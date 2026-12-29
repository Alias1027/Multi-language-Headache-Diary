// Disposable synthetic profiles. No user data, network service, APK or device is opened.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {addDays, emptyVault} from '../public/domain.mjs';
import {createOfflineQueue, JOURNAL_KEY} from '../public/offline-queue.mjs';
import {createEngine, PROFILE_KEY, validateSnapshot} from '../android/web/engine.mjs';
import * as backups from '../android/web/backup.mjs';
import {saveDiaryBatch} from '../server/diary-batch.mjs';
import {Store, unseal} from '../server/storage.mjs';

const start='2024-01-01', zone='America/New_York', now=()=> '2025-02-13T18:00:00.000Z';
const phrase='synthetic recovery drill only';
const locks={request:async(_name,fn)=>fn()};
const clone=structuredClone;
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const notes=['日记','diary','diario','journal','дневник','مفكرة','डायरी','ڈائری'];
function entry(day, revision=0){
  const date=addDays(start,day);
  const record={id:'day-'+date, date, revision, headache:day%3?'no':'yes', acute:'no',
    dailyImpact:day%3?'none':'limited',preventiveTaken:'not_applicable',notes:notes[day%8]+' '+revision};
  // Older records without a dayPeak must remain unscored.
  if(!day && revision)record.dayPeak=5;
  return {date,operationId:'batch-'+date+'-r'+revision,records:[{kind:'days',record}]};
}
function device(seed={}){
  let current=clone(seed),previous=null;
  return {
    async get(key){return clone(current[key]??null);},
    async put(key,value){current[key]=clone(value);},
    async all(){return clone(current);},
    async replace(value){current=clone(value);},
    // Synthetic native transaction, with an interruption before the commit.
    async restore(value,interrupt=false){
      const staged=clone(value);
      if(interrupt)throw Error('interrupted');
      previous=current;
      current=staged;
    },
    previous:()=>clone(previous)
  };
}
const engine=storage=>createEngine({storage,locks,now});
const queue=storage=>createOfflineQueue({storage,locks,now});
const initial=()=>({user:{id:'synthetic-profile',role:'patient'},vault:{...emptyVault(now()),enrolled:start,timezone:zone}});

test('Recovery: an unsupported journal cannot be overwritten during an upgrade or a server refresh',async()=>{
  const future={schema:3,baseState:initial(),pending:[],futureEntries:['preserve']};
  const storage=device({[JOURNAL_KEY]:future});
  await assert.rejects(queue(storage).acceptState({...initial(),csrf:'new'}),/offlineSaveFailed/);
  assert.deepEqual(await storage.get(JOURNAL_KEY),future);
});

test('Recovery: malformed Android snapshots and ambiguous operations are rejected before storage writes',async()=>{
  const storage=device(), app=engine(storage);
  await app.initialize('ur',zone,start);
  await app.save(entry(0));
  const good=await storage.all();
  for(const corrupt of [
    (j)=>j.pending.push(clone(j.pending[0])),
    (j)=>j.history.push(clone(j.history[0])),
    (j)=>{j.pending[0].records=[];},
    (j)=>{j.pending[0].date=addDays(start,1);},
    (j)=>{j.pending[0].operationId='';},
    (j)=>{j.baseState.vault.schema=2;},
    (j)=>{delete j.baseState.vault.operations;},
    (j)=>{j.baseState.user.id='other';j.pending[0].userId='other';},
    (j,b)=>{b['diary-drafts-v2-other']={drafts:{}};},
    (j)=>{j.history[0].records[0].record.notes='inconsistent';}
  ]){
    const bad=clone(good);
    corrupt(bad[JOURNAL_KEY],bad);
    assert.throws(()=>validateSnapshot(bad),/invalidBackup/);
  }
  assert.deepEqual(await storage.all(),good);
});

test('Recovery: legacy split browser journal survives 30 days offline, interrupted migration and retry',async()=>{
  const state=initial(),pending=Array.from({length:30},(_,i)=>({...entry(i),type:'diary-batch'}));
  const storage=device({state,pending});
  const old=digest(await storage.all());
  const fail=queue({...storage,put:async()=>{throw Error('quota');}});
  await fail.load();
  await assert.rejects(fail.enqueue('diary-batch',entry(0,1),state.user.id),/quota/);
  assert.equal(digest(await storage.all()),old);
  const migrating=queue(storage);
  await migrating.enqueue('diary-batch',entry(0,1),state.user.id);
  const reopened=queue(storage);
  await reopened.load();
  assert.equal(reopened.view().vault.days.length,30);
  assert.equal(reopened.view().vault.days[0].revision,2);
  assert.deepEqual(reopened.snapshot().pending.map(p=>p.operationId),[...pending,entry(0,1)].map(p=>p.operationId));
  assert.ok(reopened.snapshot().pending.every(p=>p.userId===state.user.id));
  assert.equal((await storage.get(JOURNAL_KEY)).schema,2);
  assert.deepEqual(await storage.get('pending'),pending);
});


function importFile(storage,text,password=phrase,{confirm=true,interrupt=false}={}){
  return backups.restoreBackup(text,password,{
    read:()=>storage.all(),
    confirm:()=>confirm,
    commit:s=>storage.restore(s,interrupt)
  });
}

async function prepare(count){
  const storage=device(), app=engine(storage);
  await app.initialize('hi',zone,start);
  for(let i=0;i<count;i++)await app.save(entry(i));
  for(const [day,revision] of [[0,1],[0,2],[count-1,1]])await app.save(entry(day,revision));
  const uid=app.profile().id;
  await storage.put('diary-drafts-v2-'+uid,{drafts:{d:{uid,changed:true,notes:'synthetic draft'}}});
  await storage.put('audio-sample',{at:now(),mime:'audio/wav',bytes:3,data:'YWJj'});
  const snapshot=await storage.all();
  const archive=await backups.encryptBackup(snapshot,phrase);
  return {storage,app,snapshot,archive};
}

test('Recovery: 90 offline days, wrong password, corrupt archive, cancelled and interrupted import, repeated restore',async()=>{
  const {snapshot,archive}=await prepare(90);
  const target=device(), current=engine(target);
  await current.initialize('fr',zone,start);
  await current.save(entry(5));
  const original=await target.all();
  await assert.rejects(importFile(target,archive,'incorrect-password'),/backupWrong/);
  const damaged=JSON.parse(archive);
  damaged.ciphertext=(damaged.ciphertext[0]==='A'?'B':'A')+damaged.ciphertext.slice(1);
  await assert.rejects(importFile(target,JSON.stringify(damaged)),/backupWrong/);
  assert.equal(await importFile(target,archive,phrase,{confirm:false}),'cancelled');
  await assert.rejects(importFile(target,archive,phrase,{interrupt:true}),/interrupted/);
  assert.equal(digest(await target.all()),digest(original));
  assert.equal(target.previous(),null);
  assert.equal(await importFile(target,archive),'restored');
  assert.deepEqual(target.previous(),original);
  assert.deepEqual(await target.get(JOURNAL_KEY),snapshot[JOURNAL_KEY]);
  const restored=engine(target);
  await restored.load();
  assert.equal(restored.pending().length,93);
  assert.equal(restored.view().vault.days.length,90);
  assert.equal(restored.view().vault.days[0].revision,3);
  assert.equal(restored.view().vault.days[3].dayPeak,null);
  assert.equal(restored.view().vault.days[0].dayPeak,5);
  assert.equal((await target.get('audio-sample')).data,'YWJj');
  assert.equal((await target.get('diary-drafts-v2-'+restored.profile().id)).drafts.d.notes,'synthetic draft');
  await restored.save(entry(90));
  const edited=digest(await target.all());
  assert.equal(await importFile(target,archive),'duplicate');
  assert.equal(digest(await target.all()),edited);
  assert.deepEqual(target.previous(),original,'duplicate restore must not replace the recovery point');
  const next=await backups.decryptBackup(await backups.encryptBackup(await target.all(),phrase),phrase);
  assert.equal(next[PROFILE_KEY].lastRestoreId,undefined);
  assert.equal(next[JOURNAL_KEY].pending.length,94);
});

test('Recovery: 365 offline days and three edits survive encrypted restore, lost ACK and SQLite replay',async t=>{
  const count=365, {archive,snapshot}=await prepare(count);
  const target=device();
  await importFile(target,archive);
  const app=engine(target);
  await app.load();
  const days=app.view().vault.days;
  assert.equal(days.length,count);
  assert.deepEqual(app.pending(),snapshot[JOURNAL_KEY].pending);
  const dir=mkdtempSync(join(tmpdir(),'headache-synthetic-recovery-'));
  let store;
  try {
    store=new Store(dir);
    const email='synthetic-recovery@example.invalid';
    const id=store.createUser(email,'synthetic recovery credentials',initial().vault,true);
    const remote=()=>({user:{id,email,role:'patient'},vault:store.get(id).vault,csrf:'synthetic-session'});
    await app.bind(remote(),'https://synthetic.example.invalid');
    let lose=true, sent=0,duplicates=0;
    const api=async(path,body)=>{
      if(path==='/api/state')return remote();
      assert.equal(path,'/api/diary/batch');
      const result=saveDiaryBatch(store,store.get(id),body,now());
      sent++;
      if(result.duplicate)duplicates++;
      if(lose&&sent===100){lose=false;throw Object.assign(Error('lost acknowledgement'),{network:true});}
      return result;
    };
    assert.equal((await app.sync(api)).status,'network');
    assert.equal(app.pending().length,count+3-99);
    const partial=await target.all();
    assert.equal(partial[JOURNAL_KEY].baseState.csrf,undefined);
    const resumeFile=await backups.encryptBackup(partial,phrase);
    const second=device();
    await importFile(second,resumeFile);
    const resume=engine(second);
    await resume.load();
    await resume.bind(remote(),'https://synthetic.example.invalid');
    assert.equal((await resume.sync(api)).status,'synced');
    assert.equal(resume.pending().length,0);
    assert.equal(duplicates,1);
    const expected=count+3;
    assert.equal(sent,expected+1);
    assert.equal((await second.get(JOURNAL_KEY)).history.length,expected);
    assert.equal(await importFile(second,resumeFile),'duplicate');
    assert.equal((await second.get(JOURNAL_KEY)).pending.length,0);
    store.close();store=new Store(dir);
    const confirmed=store.get(id).vault;
    assert.deepEqual(confirmed.days,days);
    assert.equal(confirmed.revision,expected);
    assert.deepEqual(confirmed.diaryBatches.map(b=>b.id),snapshot[JOURNAL_KEY].pending.map(b=>b.operationId));
    const chain=store.db.prepare('SELECT revision FROM revisions WHERE user_id=? ORDER BY revision').all(id);
    assert.deepEqual(chain.map(x=>x.revision),Array.from({length:expected},(_,i)=>i+1));
    const readRevision=n=>unseal(store.db.prepare('SELECT body FROM revisions WHERE user_id=? AND revision=?').get(id,n).body,store.key,id+':vault');
    assert.deepEqual([count,count+1,count+2].map(n=>readRevision(n).days[0].revision),[1,2,3]);
    assert.equal(store.db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
    t.diagnostic('365 dates, 368 SQLite revisions, 1 lost acknowledgement retried, 0 outstanding operations');
  } finally {
    store?.close();
    rmSync(dir,{recursive:true,force:true});
  }
});

test('Recovery: same-profile archives missing newer diary edits cannot roll back a current offline device',async()=>{
  const source=device(), app=engine(source);
  await app.initialize('zh',zone,start);
  await app.save(entry(0));
  const prior=await source.all(), archive=await backups.encryptBackup(prior,phrase);
  await app.save(entry(0,1));
  const latest=await source.all();
  assert.equal(await importFile(source,archive),'older');
  assert.deepEqual(await source.all(),latest);
  assert.equal(source.previous(),null);
  const legacy=clone(latest);
  legacy[JOURNAL_KEY].history.pop();
  const incompleteHistory=device(legacy);
  assert.equal(await importFile(incompleteHistory,archive),'older');
  assert.deepEqual(await incompleteHistory.all(),legacy);
  // A fresh installation can still read that original v1 backup.
  const fresh=device();
  assert.equal(await importFile(fresh,archive),'restored');
  assert.deepEqual(await fresh.get(JOURNAL_KEY),prior[JOURNAL_KEY]);
});

test('Recovery: immediate account binding retains last history row and older linked backups can repair it',async()=>{
  const source=device(), app=engine(source);
  await app.initialize('ur',zone,start);
  await app.save(entry(0));
  await app.save(entry(0,1));
  await app.bind(initial(),'https://synthetic.example.invalid');
  const linked=await source.all();
  assert.equal(linked[JOURNAL_KEY].history.length,2);
  linked[JOURNAL_KEY].history.pop();
  const fixed=validateSnapshot(linked);
  assert.equal(linked[JOURNAL_KEY].history.length,1,'validation cannot change its input');
  assert.deepEqual(fixed[JOURNAL_KEY].history.map(x=>x.operationId),[entry(0).operationId,entry(0,1).operationId]);
  linked[JOURNAL_KEY].history.pop();
  assert.throws(()=>validateSnapshot(linked),/invalidBackup/,'missing non-final entries must not be guessed');
});

test('Recovery: a matching operation ID cannot hide two different diary entries',async()=>{
  const store=device(),app=engine(store);
  await app.initialize('zh',zone,start);
  await app.save(entry(0));
  const original=await store.all(), other=clone(original);
  for(const row of [other[JOURNAL_KEY].pending[0],other[JOURNAL_KEY].history[0]]){
    row.records[0].record.notes='Different synthetic diary with the same operation ID';
  }
  const file=await backups.encryptBackup(other,phrase);
  assert.equal(await importFile(store,file),'older');
  assert.deepEqual(await store.all(),original);
  assert.equal(store.previous(),null);
});
