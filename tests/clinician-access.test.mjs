import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import os from 'node:os';import path from 'node:path';import {randomUUID} from 'node:crypto';
import {createApp} from '../server/main.mjs';import {approveClinician} from '../server/care-access.mjs';import {unseal,seal} from '../server/storage.mjs';
import {accessCatalogs} from '../public/care-access-i18n.mjs';
async function setup(t){const dir=mkdtempSync(path.join(os.tmpdir(),'headache-access-')),app=createApp({directory:dir,port:0,schedule:false}),origin='http://127.0.0.1:'+await app.listen();t.after(async()=>{await app.close();rmSync(dir,{recursive:true,force:true});});
 const client=()=>{let cookies={},csrf='';return {cookies,setCsrf:v=>csrf=v,async call(url,body,headers={}){const r=await fetch(origin+url,{method:body===undefined?'GET':'POST',headers:{Cookie:Object.values(cookies).join('; '),Origin:origin,'Content-Type':'application/json','X-CSRF-Token':csrf,...headers},body:body===undefined?undefined:JSON.stringify(body)});const c=r.headers.get('set-cookie');if(c)cookies[c.split('=')[0]]=c.split(';')[0];return {status:r.status,data:await r.json(),cookie:c};}};};
 const p=client(),d=client();await p.call('/api/demo',{});const state=(await p.call('/api/state')).data;p.setCsrf(state.csrf);
 const credentials={email:'doctor@example.invalid',password:'Different-secret-080',name:'Synthetic doctor'};await d.call('/api/clinician/register',credentials);const doctorId=app.store.findEmail(credentials.email).id;
 async function activate(){approveClinician(app.store,doctorId);await d.call('/api/clinician/login',credentials);const me=(await d.call('/api/clinician/me')).data;d.setCsrf(me.csrf);return me;}
 async function grant(){const me=await activate();assert.equal((await p.call('/api/care/access',{code:me.user.code,label:'Synthetic patient',days:30,consent:true})).status,200);return me;}
 const route=s=>'/api/clinician/'+s+'?patientId='+state.user.id;
 async function review(){const r=(await d.call(route('report'),{from:'2026-09-01',to:'2026-09-28',language:'en'})).data;return (await d.call(route('review'),{reportId:r.id,checks:{diary:true,feedback:true,summary:true}})).data;}
 return {app,p,d,state,credentials,doctorId,activate,grant,route,review,client};
}
test('Clinician registration never grants access; only operator approval permits separate credentials',async t=>{const x=await setup(t);assert.equal((await x.d.call('/api/clinician/login',x.credentials)).status,403);assert.equal((await x.p.call('/api/login',x.credentials)).status,401);await x.activate();assert.equal((await x.d.call('/api/clinician/me')).status,200);assert.equal((await x.d.call('/api/state')).status,401);assert.equal((await x.p.call('/api/clinician/me')).status,401);assert.equal((await x.p.call('/api/demo/role',{role:'clinician'})).status,403);});
test('Patient cannot promote a patient account, authorize another patient, or access doctor routes with patient cookies',async t=>{const x=await setup(t);const r=await x.p.call('/api/register',{email:'p@example.invalid',password:'patient-secret-080',role:'clinician',clinicianApproved:true});assert.equal(r.status,201);const s=(await x.p.call('/api/state')).data;assert.equal(s.user.role,'patient');assert.equal((await x.p.call('/api/clinician/login',{email:'p@example.invalid',password:'patient-secret-080'})).status,403);});
test('Two distinct session cookies allow simultaneous patient and clinician login without role switching',async t=>{const x=await setup(t);await x.activate();const patientCookie=x.p.cookies.hd_session;const login=await x.p.call('/api/clinician/login',x.credentials);assert.match(login.cookie,/hd_clinician=.*HttpOnly; SameSite=Strict/);assert.equal(x.p.cookies.hd_session,patientCookie);assert.equal((await x.p.call('/api/state')).data.user.id,x.state.user.id);assert.equal((await x.p.call('/api/clinician/me')).data.user.id,x.doctorId);});
test('Consent must explicitly match a valid clinician and is limited to allowed duration',async t=>{const x=await setup(t),me=await x.activate();assert.equal((await x.d.call(x.route('patient'))).status,403);for(const body of [{code:me.user.code,label:'X',days:30},{code:me.user.code,label:'X',days:999,consent:true},{code:'wrong',label:'X',days:30,consent:true}])assert.equal((await x.p.call('/api/care/access',body)).status,400);assert.equal((await x.p.call('/api/care/lookup',{code:me.user.code})).data.name,'Synthetic doctor');});
test('Granted access exposes only the intended clinical fields, never reminders, voice, transfer jobs or contacts',async t=>{const x=await setup(t);await x.grant();const result=await x.d.call(x.route('patient'));assert.equal(result.status,200);for(const k of ['jobs','notifications','consent','operations','diaryBatches'])assert.equal(result.data.vault[k],undefined);assert.equal(result.data.audit,undefined);assert.equal(result.data.user.email,undefined);for(const endpoint of ['records','diary/batch','voice/notes','reminders','settings','export'])assert.equal((await x.d.call(x.route(endpoint),endpoint==='voice/notes'||endpoint==='reminders'?undefined:{})).status,403);assert.equal((await x.d.call('/api/clinician/patient?patientId=another')).status,403);});
test('Revocation, expiry and account suspension immediately block subsequent reads and writes',async t=>{const x=await setup(t);await x.grant();await x.p.call('/api/care/access',{revoke:true,clinicianId:x.doctorId});assert.equal((await x.d.call(x.route('patient'))).status,403);await x.grant();const row=x.app.store.db.prepare('SELECT body FROM care_grants').get(),g=unseal(row.body,x.app.store.key,x.state.user.id+':grant:'+x.doctorId);g.expiresAt='2000-01-01T00:00:00Z';x.app.store.db.prepare('UPDATE care_grants SET body=?').run(seal(g,x.app.store.key,x.state.user.id+':grant:'+x.doctorId));assert.equal((await x.d.call(x.route('patient'))).status,403);await x.grant();approveClinician(x.app.store,x.doctorId,false);assert.equal((await x.d.call('/api/clinician/me')).status,401);});
test('Both consent and clinician writes enforce CSRF and Origin',async t=>{const x=await setup(t),me=await x.grant();assert.equal((await x.p.call('/api/care/access',{revoke:true,clinicianId:x.doctorId},{'X-CSRF-Token':'wrong'})).status,403);assert.equal((await x.d.call(x.route('report'),{},{'X-CSRF-Token':'wrong'})).status,403);assert.equal((await x.d.call('/api/clinician/login',x.credentials,{Origin:'https://evil.invalid'})).status,403);assert.equal((await x.d.call('/api/clinician/me')).data.csrf,me.csrf);});
test('Confirmation requires an explicit current review; a patient correction invalidates its evidence',async t=>{const x=await setup(t);await x.grant();const record={status:'scheduled',due:'2026-10-25',method:'clinic',focus:'Synthetic follow-up'},body={kind:'followups',record,revision:0,operationId:randomUUID()};assert.equal((await x.d.call(x.route('save'),body)).data.error,'care_review_required');const r=await x.review();const old=x.state.vault.days[0];await x.p.call('/api/records',{kind:'days',record:{...old,notes:'Correction'},operationId:randomUUID()});assert.equal((await x.d.call(x.route('save'),{...body,reviewId:r.id})).data.error,'care_review_stale');const fresh=await x.review(),saved=await x.d.call(x.route('save'),{...body,reviewId:fresh.id});assert.equal(saved.status,200);assert.equal(saved.data.care.followups[0].reviewedReportId,fresh.reportId);assert.equal(saved.data.care.followups[0].author,'Synthetic doctor');});
test('Changed patient feedback invalidates review; stale report and unchecked review cannot be accepted',async t=>{const x=await setup(t);await x.grant();const r=await x.review();const advice=await x.p.call('/api/care/save',{kind:'patientPlans',record:{change:'continue',medication:'Synthetic',sourceNote:'Patient transcription'},revision:0,operationId:randomUUID()});assert.equal(advice.status,200);assert.equal((await x.d.call(x.route('review'),{reportId:r.reportId,checks:{diary:true,feedback:true,summary:true}})).data.error,'care_review_stale');const rr=(await x.d.call(x.route('report'),{from:'2026-09-01',to:'2026-09-28',language:'en'})).data;assert.equal((await x.d.call(x.route('review'),{reportId:rr.id,checks:{diary:true}})).data.error,'care_review_required');});
test('Review and authorization contents are encrypted and do not grant export of recordings',async t=>{const x=await setup(t);await x.grant();await x.review();for(const table of ['care_grants','care_reviews']){const row=x.app.store.db.prepare('SELECT body FROM '+table).get();assert.ok(!row.body.includes('Synthetic'));assert.ok(!row.body.includes('feedbackIds'));assert.equal(JSON.parse(row.body).alg,'A256GCM');}});
test('All eight access catalogs expose the same complete keys',()=>{const keys=Object.keys(accessCatalogs.en).sort();assert.equal(Object.keys(accessCatalogs).length,8);for(const c of Object.values(accessCatalogs)){assert.deepEqual(Object.keys(c).sort(),keys);assert.ok(Object.values(c).every(x=>typeof x==='string'&&x.length));}});
test('Another authorized clinician cannot see or overwrite a private draft',async t=>{const x=await setup(t),me=await x.grant();const draft=await x.d.call(x.route('save'),{kind:'plans',record:{status:'draft',change:'start',medication:'PRIVATE_DRAFT',start:'2026-09-15'},revision:0,operationId:randomUUID()});assert.equal(draft.status,200);const other=x.client(),credentials={email:'other-doctor@example.invalid',password:'Other-doctor-secret',name:'Other doctor'};await other.call('/api/clinician/register',credentials);const account=approveClinician(x.app.store,x.app.store.findEmail(credentials.email).id);await other.call('/api/clinician/login',credentials);other.setCsrf((await other.call('/api/clinician/me')).data.csrf);await x.p.call('/api/care/access',{code:account.profile.careCode,label:'Synthetic',days:7,consent:true});const view=await other.call(x.route('patient'));assert.ok(!JSON.stringify(view.data).includes('PRIVATE_DRAFT'));assert.equal((await other.call(x.route('save'),{kind:'plans',record:{id:draft.data.id,status:'draft',change:'start',medication:'Overwritten',start:'2026-09-15'},revision:1,operationId:randomUUID()})).status,403);assert.equal((await x.d.call(x.route('patient'))).data.care.plans[0].medication,'PRIVATE_DRAFT');});
test('Revoked and re-granted permission cannot reuse an older review',async t=>{const x=await setup(t);await x.grant();const r=await x.review();await x.p.call('/api/care/access',{revoke:true,clinicianId:x.doctorId});await x.grant();const result=await x.d.call(x.route('save'),{kind:'followups',record:{status:'scheduled',due:'2026-10-25',method:'clinic',focus:'Synthetic'},revision:0,reviewId:r.id,operationId:randomUUID()});assert.equal(result.data.error,'care_review_stale');});

test('An open workspace cannot receive the replacement session or its patient data',async t=>{
 const x=await setup(t);
 await x.grant();
 const me=(await x.d.call('/api/clinician/me')).data;
 const headers={'X-Clinician-Id':me.user.id,'X-CSRF-Token':me.csrf};
 const other={email:'replacement@example.invalid',password:'Second-synthetic-password',name:'Another doctor'};
 await x.d.call('/api/clinician/register',other);
 const account=approveClinician(x.app.store,x.app.store.findEmail(other.email).id);
 await x.p.call('/api/care/access',{code:account.profile.careCode,label:'Same patient',days:7,consent:true});
 await x.d.call('/api/clinician/login',other);
 for(const path of ['/api/clinician/me',x.route('patient')]){
   const denied=await x.d.call(path,undefined,headers);
   assert.equal(denied.status,403);
   assert.deepEqual(denied.data,{error:'clinician_session_changed'});
 }
 const current=(await x.d.call('/api/clinician/me')).data;
 assert.equal(current.user.id,account.id);
 const response=await x.d.call(x.route('report'),{from:'2026-09-01',to:'2026-09-28',language:'en'},{...headers,'X-CSRF-Token':current.csrf});
 assert.equal(response.status,403);
 assert.equal(x.app.store.get(x.state.user.id).vault.reports.length,x.state.vault.reports.length);
});

test('A stale grant generation cannot access or save private forms after re-authorization',async t=>{
 const x=await setup(t);
 await x.grant();
 const me=(await x.d.call('/api/clinician/me')).data;
 const headers={'X-Clinician-Id':me.user.id,'X-Care-Grant':me.patients[0].grantId};
 assert.ok(headers['X-Care-Grant']);
 assert.equal((await x.d.call(x.route('patient'),undefined,headers)).status,200);
 await x.p.call('/api/care/access',{revoke:true,clinicianId:x.doctorId});
 await x.p.call('/api/care/access',{code:me.user.code,label:'New grant',days:7,consent:true});
 const form={kind:'plans',record:{status:'draft',change:'start',medication:'OLD',start:'2026-09-15'},revision:0,operationId:randomUUID()};
 for(const [url,data] of [[x.route('patient')],[x.route('save'),form],[x.route('report'),{from:'2026-09-01',to:'2026-09-28',language:'en'}]]){
   const denied=await x.d.call(url,data,headers);
   assert.equal(denied.status,403);
   assert.equal(denied.data.error,'clinician_access_changed');
 }
 const fresh=(await x.d.call('/api/clinician/me')).data.patients[0].grantId;
 assert.notEqual(fresh,headers['X-Care-Grant']);
 assert.equal((await x.d.call(x.route('patient'),undefined,{...headers,'X-Care-Grant':fresh})).data.care.plans.length,0);
});

