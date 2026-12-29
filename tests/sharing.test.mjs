import test from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,rmSync,readFileSync} from 'node:fs';import os from 'node:os';import path from 'node:path';import {randomBytes} from 'node:crypto';
import {Store,seal,unseal} from '../server/storage.mjs';import {syntheticVault} from '../server/fixtures.mjs';import {queueReport,processQueue,receive,correctSharedReports,runSchedule} from '../server/sharing.mjs';import {applyRecord} from '../server/core.mjs';
function setup(t){const dir=mkdtempSync(path.join(os.tmpdir(),'headache-test-'));const store=new Store(dir);t.after(()=>{store.close();rmSync(dir,{recursive:true,force:true});});const id=store.createUser('test@example.invalid','synthetic-password',syntheticVault(),true);const user=store.get(id);user.vault.consent={id:'consent-1',active:true,institution:'mock-clinic',scope:'details',expires:'2099-01-01T00:00:00Z',frequency:'monthly'};return {store,user,dir};}
test('T12: revocation before delivery is checked again and audited',t=>{const {store,user}=setup(t);queueReport(store,user,'2026-09-01','2026-09-28','en');user.vault.consent.active=false;processQueue(store,user,{force:true});assert.equal(user.vault.jobs[0].status,'cancelled');assert.equal(store.hospital.prepare('SELECT count(*) AS n FROM receipts').get().n,0);assert.ok(store.audits(user.id).some(a=>a.event==='share_blocked_consent'));});
test('T13: receiver commit then lost ACK; retry has one durable receipt',t=>{const {store,user}=setup(t);queueReport(store,user,'2026-09-01','2026-09-28','ar');processQueue(store,user,{fault:'lost_ack',force:true});assert.equal(user.vault.jobs[0].status,'retry');processQueue(store,user,{force:true});assert.equal(user.vault.jobs[0].status,'delivered');assert.equal(user.vault.jobs[0].receipt.duplicate,true);assert.equal(store.hospital.prepare('SELECT count(*) AS n FROM receipts').get().n,1);});
test('T10b: edits queue a correction and preserve old received version',t=>{const {store,user}=setup(t);queueReport(store,user,'2026-09-01','2026-09-28','en');processQueue(store,user,{force:true});applyRecord(user.vault,'days',{...user.vault.days[0],headache:'yes'},'correction');correctSharedReports(store,user);processQueue(store,user,{force:true});const rows=store.hospital.prepare('SELECT revision FROM receipts ORDER BY revision').all();assert.deepEqual(rows.map(x=>x.revision),[1,2]);assert.equal(user.vault.reports[0].summary.headacheDays,8);assert.equal(user.vault.reports[1].summary.headacheDays,9);});
test('Authentication encryption: tamper and wrong context are rejected',()=>{const key=randomBytes(32),packet=seal({clinical:'test'},key,'a');assert.deepEqual(unseal(packet,key,'a'),{clinical:'test'});assert.throws(()=>unseal(packet,key,'b'));const p=JSON.parse(packet);p.tag=randomBytes(16).toString('base64');assert.throws(()=>unseal(JSON.stringify(p),key,'a'));});
test('Persisted patient content is encrypted; owner identifiers bind ciphertext',t=>{const {store,user,dir}=setup(t);user.vault.days[0].notes='CONFIDENTIAL-SYNTHETIC-MARKER';store.save(user,{history:true});assert.equal(store.get(user.id).vault.days[0].notes,'CONFIDENTIAL-SYNTHETIC-MARKER');for(const suffix of ['diary.sqlite','diary.sqlite-wal']){const b=readFileSync(path.join(dir,suffix));assert.equal(b.includes(Buffer.from('CONFIDENTIAL-SYNTHETIC-MARKER')),false);}const row=store.db.prepare('SELECT vault FROM users').get();assert.throws(()=>unseal(row.vault,store.key,'other:vault'));});
test('Receiver patient mismatch rejected; summary scope omits raw details',t=>{const {store,user}=setup(t);user.vault.consent.scope='summary';const j=queueReport(store,user,'2026-09-01','2026-09-28','en');processQueue(store,user,{force:true});assert.throws(()=>receive(store,j,j.packet,'wrong-patient'),/identity_mismatch/);const p=unseal(j.packet,store.hospitalKey,'transfer:'+j.id);assert.equal(p.details,undefined);assert.equal(p.report.language,'en');});
test('Five failures require attention; retry backoff has future timestamp',t=>{const {store,user}=setup(t);queueReport(store,user,'2026-09-01','2026-09-28','en');for(let i=0;i<5;i++)processQueue(store,user,{force:true,fault:'offline'});assert.equal(user.vault.jobs[0].status,'needs_attention');assert.ok(user.vault.jobs[0].nextAttempt>Date.now());});
test('Scheduler is idempotent for same source revision and completed period',t=>{const {store,user}=setup(t);runSchedule(store,user,'2026-10-10T10:00:00Z');runSchedule(store,user,'2026-10-10T10:01:00Z');assert.equal(user.vault.jobs.length,1);assert.equal(user.vault.jobs[0].from,'2026-09-01');assert.equal(user.vault.jobs[0].to,'2026-09-30');});
test('Expired consent blocks delivery and new consent cannot revive old queued work',t=>{const {store,user}=setup(t);queueReport(store,user,'2026-09-01','2026-09-28','en');user.vault.consent.id='replacement';processQueue(store,user,{force:true});assert.equal(user.vault.jobs[0].status,'cancelled');user.vault.consent.expires='2000-01-01T00:00:00Z';assert.throws(()=>queueReport(store,user,'2026-09-01','2026-09-28','en'),/consent_required/);});
test('Queued packet is immutable across later in-memory edits',t=>{const {store,user}=setup(t);const j=queueReport(store,user,'2026-09-01','2026-09-28','en');user.vault.days[0].notes='later-change';const p=unseal(j.packet,store.hospitalKey,'transfer:'+j.id);assert.equal(p.details.days[0].notes,'');assert.equal(p.revision,1);});
test('Manual retry recovers needs_attention without creating a new transfer ID',t=>{const {store,user}=setup(t);const j=queueReport(store,user,'2026-09-01','2026-09-28','en');for(let i=0;i<5;i++)processQueue(store,user,{force:true,fault:'offline'});processQueue(store,user,{force:true,retryAttention:true});assert.equal(j.status,'delivered');assert.equal(j.attempts,6);assert.equal(store.hospital.prepare('SELECT count(*) AS n FROM receipts').get().n,1);});

test('Detailed transfers use diary-local half-open episode intervals and never extend an unknown end',t=>{
  const {store,user}=setup(t);
  const v=user.vault;
  const episode=(id,start,end,endStatus)=>({id,start,end,endStatus});
  v.episodes=[
    episode('prior-unknown','2026-08-30T01:00:00Z',null,'unknown'),
    episode('ended-at-midnight','2026-08-31T15:00:00Z','2026-08-31T16:00:00Z','ended'),
    episode('carried','2026-08-31T15:00:00Z','2026-08-31T16:00:00.001Z','ended'),
    episode('ongoing','2026-08-31T15:00:00Z',null,'ongoing'),
    episode('same-day-unknown','2026-09-01T02:00:00Z',null,'unknown'),
    episode('next-day','2026-09-01T16:00:00Z',null,'unknown')
  ];
  const job=queueReport(store,user,'2026-09-01','2026-09-01','en','2026-09-04T00:00:00Z');
  const packet=unseal(job.packet,store.hospitalKey,'transfer:'+job.id);
  assert.deepEqual(packet.details.episodes.map(e=>e.id),['carried','ongoing','same-day-unknown']);
  assert.equal(packet.report.summary.carriedIn,2);
  assert.equal(packet.report.summary.episodes,1);
});


