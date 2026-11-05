import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
test('Clinician registration requires a valid display name without creating invalid accounts',async t=>{
 const directory=mkdtempSync(path.join(os.tmpdir(),'headache-registration-http-'));
 const app=createApp({directory,port:0,schedule:false});
 t.after(async()=>{await app.close();const resolved=path.resolve(directory);assert.equal(path.dirname(resolved),path.resolve(os.tmpdir()));assert.ok(path.basename(resolved).startsWith('headache-registration-http-'));rmSync(resolved,{recursive:true,force:true});});
 const origin='http://127.0.0.1:'+await app.listen();
 async function register(name){return fetch(origin+'/api/clinician/register',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email:'registration-test@example.invalid',password:'Synthetic-registration-test-only',name})});}
 for(const name of [undefined,'','   ','x'.repeat(81),{text:'Not a string'}]){
  const r=await register(name);assert.equal(r.status,400);assert.deepEqual(await r.json(),{error:'invalid_clinician_name'});
  assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM users').get().n,0);
 }
 const valid=await register('  合成测试医生  ');assert.equal(valid.status,201);assert.deepEqual(await valid.json(),{ok:true,pending:true});
 const user=app.store.get(app.store.findEmail('registration-test@example.invalid').id);
 assert.equal(user.profile.displayName,'合成测试医生');assert.equal(user.profile.clinicianApproved,false);
 assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM care_grants').get().n,0);
});
