import {emptyVault,applyRecord,dateAt,validate,validDate} from '../../public/domain.mjs';
import {createOfflineQueue,JOURNAL_KEY} from '../../public/offline-queue.mjs';
export const PROFILE_KEY='android-profile-v1';
const clone=x=>structuredClone(x);
export function httpsOrigin(value){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw new Error('httpsOnly');return u.origin;}
export function createEngine({storage,locks,now=()=>new Date().toISOString()}){
 const journalStorage={...storage,put:async(k,v)=>{
  if(k===JOURNAL_KEY){
   v=clone(v);
   delete v.baseState?.csrf;
   v.history??=[];
   const known=new Set(v.history.map(h=>h.operationId));
   for(const p of v.pending)if(!known.has(p.operationId))v.history.push(clone(p));
  }
  return storage.put(k,v);
 }};
 const queue=createOfflineQueue({storage:journalStorage,locks,now});
 let profile;
 async function load(){profile=await storage.get(PROFILE_KEY);await queue.load();return profile;}
 async function initialize(language,timezone,enrolled){
  if(await storage.get(PROFILE_KEY))throw new Error('profileExists');
  new Intl.DateTimeFormat('en',{timeZone:timezone}).format();
  if(!validDate(enrolled)||enrolled>dateAt(now(),timezone))throw new Error('invalid_date');
  if(!['zh','en','es','fr','ru','ar','hi','ur'].includes(language))throw new Error('invalid_language');
  const id=crypto.randomUUID(),vault={...emptyVault(now()),language,reportLanguage:language,timezone,enrolled};
  profile={schema:1,id,language,binding:null,createdAt:now()};
  await storage.replace({[PROFILE_KEY]:profile,[JOURNAL_KEY]:{schema:2,baseState:{user:{id,role:'patient',email:''},vault},pending:[],history:[]}});await load();
 }
 async function bind(remote,origin){
  origin=httpsOrigin(origin);
  if(remote?.user?.role!=='patient')throw new Error('patientOnly');
  if(profile.binding&&(profile.binding.origin!==origin||profile.binding.userId!==remote.user.id))throw new Error('sameAccount');
  // A save appends the history entry inside the storage adapter. Bind from
  // the committed journal, not the optimistic queue snapshot.
  const j=await queue.load(),local=queue.view().vault;
  // Reauthentication must never downgrade the last confirmed server snapshot.
  // Pending local revisions remain separate and are checked against the server below.
  if(profile.binding&&j.baseState.vault.revision>remote.vault.revision)throw new Error('offlineRevisionConflict');
  if(j.pending.length&&(local.timezone!==remote.vault.timezone||local.enrolled<remote.vault.enrolled))throw new Error('dateConflict');
  const next=clone(j);next.baseState=clone(remote);delete next.baseState.csrf;
  next.pending.forEach(p=>{p.userId=remote.user.id;});
  const verify=clone(remote.vault);
  for(const item of next.pending){if(verify.diaryBatches?.some(b=>b.id===item.operationId))continue;for(const [i,row] of item.records.entries())applyRecord(verify,row.kind,row.record,item.operationId+'_'+i,item.queuedAt);}
  const all=await storage.all(),oldId=j.baseState.user.id;
  for(const key of Object.keys(all)){if(key==='diary-drafts-v2-'+oldId){const drafts=clone(all[key]);Object.values(drafts.drafts).forEach(d=>{d.uid=remote.user.id;});delete all[key];all['diary-drafts-v2-'+remote.user.id]=drafts;}}
  const linked={...profile,binding:{origin,userId:remote.user.id,email:remote.user.email,linkedAt:profile.binding?.linkedAt||now()}};
  await storage.replace({...all,[PROFILE_KEY]:linked,[JOURNAL_KEY]:next});await load();return linked;
 }
 async function save(batch){await queue.enqueue('diary-batch',batch,profile.binding?.userId||profile.id);return {queued:true};}
 async function sync(api){if(!profile.binding)throw new Error('linkFirst');return queue.sync({readState:async()=>{const s=await api('/api/state');if(s.user.id!==profile.binding.userId)throw new Error('sameAccount');return s;},send:(path,body)=>api(path,body)});}
 async function language(value){profile={...profile,language:value};await storage.put(PROFILE_KEY,profile);}
 return {load,initialize,bind,save,sync,language,view:()=>queue.view(),pending:()=>queue.snapshot().pending,profile:()=>clone(profile)};
}

// Pending operations are replayed in order. Their history can have the device
// profile ID from before account linking, but must describe the same edits.
export function validateSnapshot(input){
 const snapshot=clone(input);
 const requireValid=ok=>{if(!ok)throw new Error('invalidBackup');};
 const profile=snapshot?.[PROFILE_KEY], journal=snapshot?.[JOURNAL_KEY];
 requireValid(profile?.schema===1 && typeof profile.id==='string' && profile.id);
 requireValid(['zh','en','es','fr','ru','ar','hi','ur'].includes(profile.language));
 requireValid(journal?.schema===2 && Array.isArray(journal.history) && Array.isArray(journal.pending));
 const user=journal.baseState?.user,vault=journal.baseState?.vault;
 requireValid(user?.role==='patient' && typeof user.id==='string' && user.id);
 if(profile.binding)httpsOrigin(profile.binding.origin);
 requireValid(user.id===(profile.binding?profile.binding.userId:profile.id));
 requireValid(vault?.schema===1 && validDate(vault.enrolled) && Number.isSafeInteger(vault.revision) &&
   vault.revision>=0 && typeof vault.timezone==='string' && Array.isArray(vault.operations));
 new Intl.DateTimeFormat('en',{timeZone:vault.timezone}).format();
 const kinds=['days','episodes','medications','preventives'];
 for(const kind of kinds){
   const rows=vault[kind];
   requireValid(Array.isArray(rows));
   for(const row of rows)validate(kind,row);
   requireValid(new Set(rows.map(r=>r.id)).size===rows.length);
 }
 requireValid(new Set(vault.days.map(day=>day.date)).size===vault.days.length);
 const history=new Map(),pending=new Set();
 function indexHistory(item){
   requireValid(item?.type==='diary-batch' && [user.id,profile.id].includes(item.userId));
   requireValid(/^[a-zA-Z0-9_-]{1,80}$/.test(item.operationId||'') && !history.has(item.operationId));
   requireValid(validDate(item.date) && Array.isArray(item.records) && item.records.length>=1 && item.records.length<=31);
   requireValid(item.records.filter(row=>row?.kind==='days').length===1);
   const ids=new Set();
   for(const row of item.records){
     requireValid(kinds.includes(row?.kind) && row.record?.id);
     if(row.kind==='days')requireValid(row.record.date===item.date);
     ids.add(row.kind+':'+row.record.id);
   }
   requireValid(ids.size===item.records.length);
   history.set(item.operationId,item);
 }
 for(const item of journal.history)indexHistory(item);
 // Old v1 backups taken immediately after account linking can be missing
 // just the final history row. The intact pending batch is its source.
 const tail=journal.pending.at(-1);
 if(profile.binding && tail && !history.has(tail.operationId)){
   indexHistory(tail);
   journal.history.push(clone(tail));
 }
 for(const item of journal.pending){
   const logged=history.get(item?.operationId);
   requireValid(logged && !pending.has(item.operationId) && item.type==='diary-batch' && item.userId===user.id);
   requireValid(logged.date===item.date && JSON.stringify(logged.records)===JSON.stringify(item.records));
   for(const row of item.records)validate(row.kind,row.record);
   pending.add(item.operationId);
 }
 for(const key of Object.keys(snapshot)){
   if(key==='diary-drafts-v2-'+user.id){
     const drafts=snapshot[key]?.drafts;
     requireValid(drafts && typeof drafts==='object' && !Array.isArray(drafts));
     for(const draft of Object.values(drafts))requireValid(draft && (draft.uid==null || draft.uid===user.id));
   } else requireValid(key===PROFILE_KEY || key===JOURNAL_KEY || key==='android-care-cache' || key.startsWith('audio-'));
 }
 return snapshot;
}
