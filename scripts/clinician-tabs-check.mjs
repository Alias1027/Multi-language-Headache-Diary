// Two clinician pages in one browser, synthetic patients in a disposable store only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
import {approveClinician,saveGrant} from '../server/care-access.mjs';
import {loadCare} from '../server/care.mjs';
import {syntheticVault} from '../server/fixtures.mjs';
import {addDays,dateAt} from '../public/domain.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const tmp=path.resolve(os.tmpdir());
const directory=mkdtempSync(path.join(tmp,'headache-tabs-'));
const app=createApp({directory,port:0,schedule:false});
const password='Synthetic-browser-test-only',results=[],errors=[];
let browser;
try{
 const base='http://127.0.0.1:'+await app.listen();
 const url=base+'/clinician.html?lang=en';
 browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 const context=await browser.newContext();
 context.setDefaultTimeout(6000);
 const a=await context.newPage(),b=await context.newPage();
 for(const page of [a,b]){
   page.on('pageerror',err=>errors.push(err.message));
   page.on('dialog',dialog=>dialog.accept());
 }
 function doctor(name){
   const email=name+'@example.invalid';
   const id=app.store.createUser(email,password,{},true);
   const user=app.store.get(id);
   Object.assign(user.profile,{role:'clinician',displayName:name});
   app.store.save(user);
   return {id,email,code:approveClinician(app.store,id).profile.careCode};
 }
 const first=doctor('Reviewer-A'),second=doctor('Reviewer-B');
 const diary=syntheticVault();
 const last=dateAt(Date.now(),diary.timezone);
 diary.days=[{...diary.days[0],date:addDays(last,-900)},{...diary.days[1],date:last}];
 const patientId=app.store.createUser('shared@example.invalid',password,diary,true);
 const otherId=app.store.createUser('different@example.invalid',password,syntheticVault(),true);
 const grant=(doctor,id=patientId)=>saveGrant(app.store,app.store.get(id),{code:doctor.code,label:id===patientId?'Shared patient':'Other patient',days:30,consent:true});
 grant(first);grant(second);grant(first,otherId);
 async function login(page,doctor){
   await page.locator('[name=email]').fill(doctor.email);
   await page.locator('[name=password]').fill(password);
   await page.locator('button[value=login]').click();
   await page.locator('.care-code').waitFor();
   assert.equal(await page.locator('.care-code').innerText(),doctor.code);
 }
 async function enter(page,id=patientId){
   await page.locator('#patient-select').selectOption(id);
   await page.locator('#doctor-diary').waitFor();
 }
 async function form(page){
   await page.locator('[data-action=care-tab][data-tab=plans]').click();
   await page.locator('[name=medication]').fill('Private form A');
   await page.locator('#care-form [name=start]').fill('2026-09-15');
 }
 function focus(page){return page.evaluate(()=>window.dispatchEvent(new Event('focus')));}
 async function empty(page){
   await page.locator('#doctor-auth').waitFor();
   assert.equal(await page.locator('#doctor-diary,#doctor-summary,#doctor-advice,#patient-select,#care-form').count(),0);
   assert.equal(await page.locator('body').innerText().then(s=>s.includes('Shared patient')),false);
 }
 await Promise.all([a.goto(url),b.goto(url)]);
 await a.locator('#doctor-auth').waitFor();
 await b.locator('#doctor-auth').waitFor();
 await login(a,first);await enter(a);await form(a);
 // Another login replaces the browser cookie while the first tab has an unsaved form.
 await login(b,second);
 await focus(a);
 await empty(a);
 assert.equal(loadCare(app.store,patientId).plans.length,0);
 assert.equal(await b.locator('.care-code').innerText(),second.code);
 results.push('A replacement session removes the previous form without signing the other tab out');
 await enter(b);
 assert.equal(await b.locator('#doctor-report [name=from]').inputValue(),addDays(last,-364));
 assert.equal(await b.locator('#doctor-report [name=to]').inputValue(),last);
 await b.locator('#doctor-report button').click();
 await b.locator('#report-paper').waitFor();
 results.push('A diary spanning 901 days opens with a working 365-day local date range');
 const longFrom=addDays(last,-420);
 await b.locator('#doctor-report [name=from]').fill(longFrom);
 const saved=b.waitForResponse(r=>r.url().includes('/api/clinician/report?'));
 await b.locator('#doctor-report button').click();
 const previous=await (await saved).json();
 const history=b.locator('#report-history');
 await history.locator('option[value="'+previous.id+'"]').waitFor({state:'attached'});
 await history.selectOption('');
 assert.equal(await b.locator('#doctor-report [name=from]').inputValue(),addDays(last,-364));
 await history.selectOption(previous.id);
 assert.equal(await b.locator('#doctor-report [name=from]').inputValue(),longFrom);
 results.push('Historical summaries preserve their wider original window');
 await login(a,first);
 await empty(b);
 await enter(a);await form(a);
 const verifyURL=base+'/api/clinician/me';
 await a.route(verifyURL,r=>r.abort(),{times:1});
 await focus(a);
 await a.locator('#clinician-check button').waitFor();
 assert.equal(await a.locator('#care-form').isVisible(),false);
 await a.locator('#clinician-check button').click();
 await a.locator('#care-form').waitFor();
 assert.equal(await a.locator('[name=medication]').inputValue(),'Private form A');
 results.push('A failed foreground check hides the form and a matching session recovers it');
 saveGrant(app.store,app.store.get(otherId),{revoke:true,clinicianId:first.id});
 await focus(a);
 await a.locator('#patient-select option[value="'+otherId+'"]').waitFor({state:'detached'});
 assert.equal(await a.locator('[name=medication]').inputValue(),'Private form A');
 assert.equal(await a.locator('#patient-select').inputValue(),patientId);
 grant(first,otherId);
 await focus(a);
 await a.locator('#patient-select option[value="'+otherId+'"]').waitFor({state:'attached'});
 results.push('Access changes for another patient update the selector without dropping the current form');
 saveGrant(app.store,app.store.get(patientId),{revoke:true,clinicianId:first.id});
 grant(first);
 await focus(a);
 await a.locator('#doctor-diary').waitFor({state:'detached'});
 assert.equal(await a.locator('#patient-select').inputValue(),'');
 assert.equal(await a.locator('#care-form').count(),0);
 results.push('Revocation and re-grant of the same patient cannot revive an old form');
 await enter(a);
 const query=base+'/api/clinician/patient?patientId='+otherId;
 const held=Promise.withResolvers();
 await a.route(query,async route=>held.resolve({route,response:await route.fetch()}),{times:1});
 await a.locator('#patient-select').selectOption(otherId);
 const pending=await held.promise;
 await login(b,second);await empty(a);
 const finished=a.waitForEvent('requestfinished',r=>r.url()===query);
 await pending.route.fulfill({response:pending.response});
 await finished;await empty(a);
 results.push('A delayed diary response cannot reopen the retired session');
 await a.reload();await enter(a);
 await b.locator('[data-action=logout]').click();
 await empty(b);await empty(a);
 results.push('Sign-out in one tab clears the patient view in both tabs');
 await login(a,first);await enter(a);await form(a);
 await b.evaluate(async password=>{
   const response=await fetch('/api/clinician/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'Reviewer-A@example.invalid',password})});
   if(!response.ok)throw Error('Synthetic session replacement failed');
 },password);
 await focus(a);await empty(a);
 assert.equal(loadCare(app.store,patientId).plans.length,0);
 results.push('A session silently replaced for the same clinician is detected without a storage event');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({passed:results.length,results,errors},null,2));
}finally{
 await browser?.close();await app.close();
 assert.equal(path.dirname(directory),tmp);
 assert.ok(path.basename(directory).startsWith('headache-tabs-'));
 rmSync(directory,{recursive:true,force:true});
}
