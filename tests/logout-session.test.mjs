import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
import {syntheticVault} from '../server/fixtures.mjs';

for(const role of ['patient','clinician'])test(`${role}: expired and repeated logout clears its cookie without changing records`,async t=>{
  const temporaryRoot=path.resolve(os.tmpdir()),directory=mkdtempSync(path.join(temporaryRoot,'headache-logout-http-'));
  const app=createApp({directory,port:0,schedule:false});
  t.after(async()=>{await app.close();assert.equal(path.dirname(path.resolve(directory)),temporaryRoot);assert.ok(path.basename(directory).startsWith('headache-logout-http-'));rmSync(directory,{recursive:true,force:true});});
  const origin='http://127.0.0.1:'+await app.listen();
  const id=app.store.createUser(role+'@example.invalid','Synthetic-test-only-password',syntheticVault(),true);
  if(role==='clinician'){const u=app.store.get(id);u.profile.role='clinician';app.store.save(u);}
  const before=app.store.db.prepare('SELECT * FROM users').all();
  const session=app.store.session(id),cookieName=role==='patient'?'hd_session':'hd_clinician';
  const route=role==='patient'?'/api/logout':'/api/clinician/logout';
  const otherSession=app.store.session(id);
  async function logout({token=session.token,csrf=session.csrf,source=origin}={}){
    return fetch(origin+route,{method:'POST',headers:{Origin:source,Cookie:token?cookieName+'='+token:'','X-CSRF-Token':csrf,'Content-Type':'application/json'},body:'{}'});
  }
  assert.equal((await logout({csrf:'wrong'})).status,403);
  assert.equal((await logout({source:'https://evil.invalid'})).status,403);
  assert.ok(app.store.authenticate(session.token));
  app.store.db.prepare('UPDATE sessions SET expires=0 WHERE token_hash=?').run(app.store.hash(session.token));
  assert.equal((await logout({source:'https://evil.invalid'})).status,403);
  for(const token of [session.token,session.token,'', 'unknown-token']){
    const response=await logout({token});
    assert.equal(response.status,200,'Already signed-out sessions must be able to complete logout');
    assert.match(response.headers.get('set-cookie'),new RegExp('^'+cookieName+'=;.*Max-Age=0'));
    assert.deepEqual(await response.json(),{ok:true});
  }
  assert.ok(app.store.authenticate(otherSession.token),'Unrelated sessions must be retained');
  assert.deepEqual(app.store.db.prepare('SELECT * FROM users').all(),before);
  assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM sessions WHERE token_hash=?').get(app.store.hash(session.token)).n,0);
  assert.equal((await logout({token:otherSession.token,csrf:otherSession.csrf})).status,200);
  assert.equal(app.store.authenticate(otherSession.token),undefined);
});
