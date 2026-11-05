// Isolated synthetic reproduction: expired patient session must permit logout.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
import {approveClinician} from '../server/care-access.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const temporaryRoot=path.resolve(os.tmpdir());
const directory=mkdtempSync(path.join(temporaryRoot,'headache-logout-browser-'));
const app=createApp({directory,port:0,schedule:false});
let browser;
try{
  const origin='http://127.0.0.1:'+await app.listen();
  browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  const page=await browser.newPage();page.setDefaultTimeout(5000);
  await page.goto(origin);
  await page.locator('[data-action=demo]').click();
  await page.locator('[data-action=logout]').waitFor();
  const initial=await page.evaluate(async()=>await(await fetch('/api/state')).json());
  app.store.db.exec('UPDATE sessions SET expires=0');
  const expiredState=page.waitForResponse(r=>r.url()===origin+'/api/state'&&r.status()===401);
  await page.reload();
  await expiredState;
  await page.locator('[data-action=logout]').waitFor();
  const response=page.waitForResponse(r=>r.url()===origin+'/api/logout');
  await page.locator('[data-action=logout]').click();
  console.log('Expired patient logout HTTP status:',(await response).status());
  try{await page.locator('#auth-form').waitFor();}
  catch(err){console.log('Visible error:',await page.locator('#toast').innerText());throw err;}
  assert.deepEqual(app.store.get(initial.user.id).vault,initial.vault,'Logout must preserve server records');
  await page.locator('.login-choices a[href^="/clinician.html"]').click();
  await page.locator('#doctor-auth').waitFor();
  assert.match(page.url(),/clinician\.html/);
  console.log('PASS: expired cached patient -> logout -> doctor login; original records unchanged');
  const doctorId=app.store.createUser('logout-doctor@example.invalid','Synthetic-logout-test-password',{},true);
  const doctor=app.store.get(doctorId);doctor.profile.role='clinician';doctor.profile.displayName='Synthetic logout reviewer';app.store.save(doctor);
  approveClinician(app.store,doctorId);
  await page.locator('[name=email]').fill('logout-doctor@example.invalid');
  await page.locator('[name=password]').fill('Synthetic-logout-test-password');
  await page.locator('button[value=login]').click();
  await page.locator('.care-code').waitFor();
  const originalUsers=app.store.db.prepare('SELECT * FROM users ORDER BY id').all();
  app.store.db.prepare('UPDATE sessions SET expires=0 WHERE user_id=?').run(doctorId);
  const doctorLogout=page.waitForResponse(r=>r.url()===origin+'/api/clinician/logout');
  await page.locator('[data-action=logout]').click();
  assert.equal((await doctorLogout).status(),200);
  await page.locator('#doctor-auth').waitFor();
  assert.equal((await page.context().cookies()).some(c=>['hd_session','hd_clinician'].includes(c.name)),false);
  assert.deepEqual(app.store.db.prepare('SELECT * FROM users ORDER BY id').all(),originalUsers);
  console.log('PASS: expired clinician logout returns to login; cookies cleared and account data unchanged');
}finally{
  await browser?.close();await app.close();
  assert.ok(path.dirname(path.resolve(directory))===temporaryRoot&&path.basename(directory).startsWith('headache-logout-browser-'));
  rmSync(directory,{recursive:true,force:true});
}
