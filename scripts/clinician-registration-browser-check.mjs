// Synthetic, disposable registration checks. Never use the operator's active data.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const directory=mkdtempSync(path.join(os.tmpdir(),'headache-registration-browser-'));
const app=createApp({directory,port:0,schedule:false});let browser;
try{
 const origin='http://127.0.0.1:'+await app.listen();
 browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844}});page.setDefaultTimeout(5000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let requests=0;page.on('request',r=>{if(r.url().endsWith('/api/clinician/register'))requests++;});
 const passed=[];
 for(const lang of ['zh','en','es','fr','ru','ar','hi','ur']){
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+'/clinician.html?lang='+lang);
  const email='registration-'+lang+'@example.invalid',password='Synthetic-registration-test-only';
  await page.locator('[name=email]').fill(email);await page.locator('[name=password]').fill(password);
  assert.ok((await page.locator('#doctor-name-hint').innerText()).length>20);
  const before=requests;
  for(const name of ['', '   ']){
   await page.locator('[name=name]').fill(name);await page.locator('button[value=register]').click();
   await page.locator('#doctor-name-error:not([hidden])').waitFor();
   assert.equal(await page.locator('#doctor-name-error').getAttribute('role'),'alert');
   assert.equal(await page.locator('#toast').isVisible(),false,'Inline name errors should not cover the registration actions');
   assert.equal(requests,before,'Blank display name must be caught before sending registration');
   assert.equal(await page.locator('[name=name]').getAttribute('aria-invalid'),'true');
   assert.equal(await page.locator('[name=name]').evaluate(el=>el===document.activeElement),true);
   assert.equal(await page.locator('[name=email]').inputValue(),email);assert.equal(await page.locator('[name=password]').inputValue(),password);
   assert.ok(!/invalid_care_text|invalid_clinician_name|undefined/.test(await page.locator('#doctor-name-error').innerText()));
  }
  await page.locator('[name=name]').fill('  Synthetic '+lang+' reviewer  ');
  assert.equal(await page.locator('[name=name]').getAttribute('aria-invalid'),null);
  const registered=page.waitForResponse(r=>r.url().endsWith('/api/clinician/register'));
  await page.locator('button[value=register]').click();assert.equal((await registered).status(),201);
  await page.waitForFunction(()=>document.querySelector('[name=email]').value==='');
  const status=page.locator('#toast.show');
  await status.waitFor();
  assert.equal(await status.getAttribute('role'),'status');
  assert.equal(await status.evaluate(el=>getComputedStyle(el).pointerEvents),'none','Passive status must not intercept taps');
  const user=app.store.get(app.store.findEmail(email).id);
  assert.equal(user.profile.displayName,'Synthetic '+lang+' reviewer');assert.equal(user.profile.clinicianApproved,false);
  assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM care_grants').get().n,0);
  // Existing-account sign-in must not require the registration-only name.
  await page.locator('[name=email]').fill(email);await page.locator('[name=password]').fill(password);
  const login=page.waitForResponse(r=>r.url().endsWith('/api/clinician/login'));
  await page.locator('button[value=login]').click();const loginResponse=await login;
  assert.equal(loginResponse.status(),403);assert.equal((await loginResponse.json()).error,'clinician_pending');
  assert.equal(await page.locator('#doctor-name-error').isVisible(),false);
  assert.equal(await page.locator('html').getAttribute('dir'),['ar','ur'].includes(lang)?'rtl':'ltr');
  for(const width of [390,1200]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
  passed.push(lang+': blank/space-name validation, preserved inputs, pending registration, name-free login and responsive layout');
 }
 assert.deepEqual(errors,[]);assert.equal(app.store.db.prepare('SELECT count(*) AS n FROM users').get().n,8);
 console.log(JSON.stringify({passed:passed.length,results:passed,errors,scope:'Isolated synthetic accounts only; no production registration or grants'},null,2));
}finally{
 await browser?.close();await app.close();
 const resolved=path.resolve(directory);assert.equal(path.dirname(resolved),path.resolve(os.tmpdir()));assert.ok(path.basename(resolved).startsWith('headache-registration-browser-'));rmSync(resolved,{recursive:true,force:true});
}
