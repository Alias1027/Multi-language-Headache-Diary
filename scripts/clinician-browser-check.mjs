// Disposable synthetic accounts only. Covers real patient/clinician browser paths.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';import os from 'node:os';import path from 'node:path';
import {createApp} from '../server/main.mjs';import {approveClinician,saveGrant} from '../server/care-access.mjs';
import {syntheticVault} from '../server/fixtures.mjs';
import {copy as scaleCopy} from '../public/daily-scale.mjs';
import {translate,uiText} from '../public/i18n.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),out=process.argv[2]?path.resolve(process.argv[2]):null;
if(out)mkdirSync(out,{recursive:true});const directory=mkdtempSync(path.join(os.tmpdir(),'headache-clinician-browser-')),app=createApp({directory,port:0,schedule:false}),results=[],errors=[];let browser;
try{
 const origin='http://127.0.0.1:'+await app.listen();browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 const context=await browser.newContext({viewport:{width:1200,height:850}}),p=await context.newPage(),d=await context.newPage();for(const page of [p,d]){page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());}
 async function post(page,selector,endpoint,status=200){const pending=page.waitForResponse(r=>new URL(r.url()).pathname===endpoint&&r.request().method()==='POST');await page.locator(selector).click();const response=await pending;assert.equal(response.status(),status,await response.text());return response.json();}

 const entry=await context.newPage();entry.on('pageerror',error=>errors.push(error.message));
 for(const lang of ['zh','en','es','fr','ru','ar','hi','ur']){
  await entry.goto(origin+'/?lang='+lang);await entry.locator('#auth-form').waitFor();
  for(const role of ['patient','clinician']){
   if(role==='clinician'){await entry.locator('.login-choices a[href^="/clinician.html"]').click();await entry.locator('#doctor-auth').waitFor();}
   assert.equal(await entry.locator('html').getAttribute('lang'),lang);assert.equal(await entry.locator('html').getAttribute('dir'),['ar','ur'].includes(lang)?'rtl':'ltr');
   assert.equal(await entry.locator('.login-choices a').count(),2);assert.equal(await entry.locator('.login-choices [aria-current=page]').count(),1);assert.equal(await entry.locator('#doctor-lookup,#doctor-grant').count(),0);
   for(const width of [1200,390]){await entry.setViewportSize({width,height:850});assert.equal(await entry.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,role+' sign-in overflow '+lang);}
   assert.ok(!/patientLogin|clinicianLogin|loginChoices|undefined/.test(await entry.locator('body').innerText()));
   if(out)await entry.screenshot({path:path.join(out,role+'-login-'+lang+'.png')});
   results.push(lang+' '+role+' sign-in navigation, readable mobile layout and no public authorization form');
  }
  await entry.locator('.login-choices a[href^="/?lang="]').click();await entry.locator('#auth-form').waitFor();assert.equal(await entry.locator('html').getAttribute('lang'),lang);
 }
 await entry.close();
 await p.goto(origin);await p.locator('[data-action=demo]').click();await p.locator('.voice-launcher').waitFor();const initial=await p.evaluate(async()=> (await fetch('/api/state')).json());
 await d.goto(origin+'/clinician.html');await d.locator('[name=email]').fill('reviewer@example.invalid');await d.locator('[name=password]').fill('Synthetic-review-080');await d.locator('[name=name]').fill('Synthetic reviewer');await post(d,'button[value=register]','/api/clinician/register',201);
 await d.locator('[name=email]').fill('reviewer@example.invalid');await d.locator('[name=password]').fill('Synthetic-review-080');await post(d,'button[value=login]','/api/clinician/login',403);
 approveClinician(app.store,app.store.findEmail('reviewer@example.invalid').id);await post(d,'button[value=login]','/api/clinician/login');await d.locator('.care-code').waitFor();const code=await d.locator('.care-code').innerText();results.push('Doctor application, pending rejection, operator approval and distinct login');
 await p.locator('[data-page=advice]').click();assert.equal(await p.locator('#doctor-lookup,#doctor-grant').count(),0);assert.equal(await p.locator('a[href*=clinician]').count(),0);await p.locator('[data-action=open-setting][data-setting=access]').click();assert.equal(await p.locator('[data-setting=access]').getAttribute('open'),'');assert.equal(await p.locator('#doctor-lookup').count(),1);assert.equal(await p.locator('a[href*=clinician]').count(),0);results.push('Advice page shows connection shortcut only; authorization is centralized in expanded patient settings');await p.locator('#doctor-lookup [name=code]').fill(code);await post(p,'#doctor-lookup button','/api/care/lookup');await p.locator('#doctor-grant [name=label]').fill('Synthetic patient for review');await p.locator('#doctor-grant [name=consent]').check();await post(p,'#doctor-grant button','/api/care/access');results.push('Patient checks identity and explicitly grants scoped access');await p.locator('[data-page=advice]').click();assert.match(await p.locator('#care-connection').innerText(),/Synthetic reviewer/);assert.equal(await p.locator('#doctor-lookup').count(),0);results.push('Granted clinician appears in compact connection status without duplicate forms or login links');
 // A second authorized synthetic patient makes out-of-order responses observable.
 const otherVault=syntheticVault();
 const otherDay=otherVault.days.find(day=>day.headache==='yes');
 otherDay.dayPeak=9;
 otherDay.notes='Second synthetic diary';
 otherVault.episodes[0].suspectedTriggers=['exercise'];
 otherVault.episodes[0].frequencyStatus='reported';
 otherVault.episodes[0].reportedFrequency='unknown';
 otherVault.medications[0].adverse='left';
 otherVault.medications[0].responseNote='no';
 otherVault.preventives[0].reason='weather';
 const secondId=app.store.createUser('second@example.invalid',crypto.randomUUID(),otherVault,true);
 saveGrant(app.store,app.store.get(secondId),{code,label:'Second synthetic patient',days:30,consent:true});
 await d.locator('[data-action=refresh]').click();await d.locator('#patient-select option[value="'+initial.user.id+'"]').waitFor({state:'attached'});await d.locator('#patient-select').selectOption(initial.user.id);await d.locator('#doctor-diary').waitFor();assert.equal((await p.evaluate(async()=> (await fetch('/api/state')).json())).user.id,initial.user.id);results.push('Same browser retains separate roles; authorized patient selectable');
 const selectPatient=id=>d.locator('#patient-select').selectOption(id);
 const firstURL=origin+'/api/clinician/patient?patientId='+initial.user.id;
 const otherURL=origin+'/api/clinician/patient?patientId='+secondId;
 const otherNote=d.getByText('Second synthetic diary',{exact:true});
 await d.route(otherURL,route=>route.fulfill({status:503,json:{error:'network_unavailable'}}),{times:1});
 await selectPatient(secondId);
 await d.locator('#toast.show').waitFor();
 assert.equal(await d.locator('#doctor-diary, #doctor-summary, #doctor-advice').count(),0,'Failed selection must clear the preceding patient');
 const held=Promise.withResolvers();
 await d.route(firstURL,async route=>held.resolve({route,response:await route.fetch()}),{times:1});
 await selectPatient(initial.user.id);
 const pending=await held.promise;
 await selectPatient(secondId);
 await otherNote.waitFor({state:'attached'});
 const finished=d.waitForEvent('requestfinished',r=>r.url()===firstURL);
 await pending.route.fulfill({response:pending.response});
 await finished;
 await d.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.equal(await d.locator('#patient-select').inputValue(),secondId);
 assert.equal(await otherNote.count(),1,'Late response must not replace the active diary');
 results.push('Failed or delayed patient selection never leaves another patient visible');
 for(const lang of Object.keys(scaleCopy)){
  await d.locator('#clinician-language').selectOption(lang);
  const details=await d.locator('#doctor-diary dl').evaluateAll(nodes=>nodes.flatMap(node=>Array.from(node.querySelectorAll('dt'),dt=>[dt.textContent,dt.nextElementSibling.textContent])));
  for(const [label,value] of [
   [scaleCopy[lang].q2,'9'],[translate(lang,'suspectedTriggers'),translate(lang,'exercise')],
   [translate(lang,'adverse'),'left'],[translate(lang,'reason'),'weather'],
   [uiText(lang,'voice','reportedFrequency'),'unknown'],[uiText(lang,'voice','responseNote'),'no'],
   [translate(lang,'painFree'),translate(lang,'no')],[translate(lang,'functionRecovered'),translate(lang,'yes')]
  ]){
   assert.ok(details.some(([key,v])=>key===label&&v===value),lang+' missing or changed diary detail: '+label);
  }
 }
 results.push('Daily peak, suspected triggers and verbatim adverse/reason fields are visible in eight languages');
 await d.locator('#clinician-language').selectOption('zh');
 const reportPending=Promise.withResolvers();
 await d.route(origin+'/api/clinician/report?patientId='+secondId,async route=>reportPending.resolve({route,response:await route.fetch()}),{times:1});
 await d.locator('#doctor-report button').click();
 const pendingReport=await reportPending.promise;
 await selectPatient(initial.user.id);
 await otherNote.waitFor({state:'detached'});
 await d.locator('#doctor-diary').waitFor();
 const reportDone=d.waitForEvent('requestfinished',r=>r.url().includes('/api/clinician/report?patientId='+secondId));
 await pendingReport.route.fulfill({response:pendingReport.response});
 await reportDone;
 await d.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.equal(await d.locator('#doctor-summary [data-action=print]').count(),0,'Delayed summary must not appear after patient switch');
 results.push('In-flight visit summary stays with its original patient');
 await d.locator('[data-action=care-tab][data-tab=plans]').click();for(const [name,value] of Object.entries({medication:'Synthetic plan A',dose:'Demonstration dose',route:'Demonstration route',frequency:'Demonstration schedule',start:'2026-09-15',reason:'Synthetic review'}))await d.locator('#care-form [name='+name+']').fill(value);
 const draft=await post(d,'#care-form button[type=submit]','/api/clinician/save');assert.equal(draft.care.plans[0].status,'draft');
 await p.locator('[data-action=care-refresh]').click();await p.locator('[data-action=care-tab][data-tab=plans]').click();assert.equal(await p.locator('.care-record h3').filter({hasText:'Synthetic plan A'}).count(),0);results.push('Draft saved but not exposed to patient');
 await d.locator('[data-action=care-edit]').click();await d.locator('#care-form [name=status]').selectOption('confirmed');await post(d,'#care-form button[type=submit]','/api/clinician/save',400);
 async function review(){await post(d,'#doctor-report button[type=submit]','/api/clinician/report');const guide=d.locator('#doctor-summary details.card').filter({hasText:'0.5'});await guide.locator('summary').click();assert.ok(await guide.locator('p').count()>=6);assert.equal(await d.locator('#doctor-review input:checked').count(),0);await guide.locator('summary').click();for(const name of ['diary','feedback','summary'])await d.locator('#doctor-review [name='+name+']').check();return post(d,'#doctor-review button','/api/clinician/review');}
 await review();await d.locator('[data-action=care-edit]').click();await d.locator('#care-form [name=status]').selectOption('confirmed');const confirmed=await post(d,'#care-form button[type=submit]','/api/clinician/save');assert.ok(confirmed.care.plans[0].reviewedReportId);results.push('Confirmation blocked before review; explicit review links confirmed plan to summary');
 await p.locator('[data-action=care-refresh]').click();await p.locator('.feedback-form').waitFor();const feedback=p.locator('.feedback-form');await feedback.locator('[name=status]').selectOption('started');await feedback.locator('[name=actualStart]').fill('2026-09-15');await feedback.locator('[name=note]').fill('Synthetic feedback one');await post(p,'.feedback-form button','/api/care/save');await feedback.locator('[name=note]').fill('Synthetic feedback two');await feedback.locator('[name=perceivedChange]').selectOption('better');await post(p,'.feedback-form button','/api/care/save');
 await d.locator('[data-action=care-amend]').click();await d.locator('#care-form [name=amendReason]').fill('Synthetic amendment');await d.locator('#care-form [name=status]').selectOption('confirmed');await post(d,'#care-form button[type=submit]','/api/clinician/save',409);results.push('New patient feedback invalidates prior review');
 await d.locator('[data-action=refresh]').click();await d.locator('#doctor-diary .feedback-entry').first().waitFor();assert.equal(await d.locator('#doctor-diary .feedback-entry').count(),2);await review();await d.locator('[data-action=care-amend]').click();await d.locator('#care-form [name=medication]').fill('Synthetic plan B');await d.locator('#care-form [name=amendReason]').fill('Synthetic amendment after feedback');await d.locator('#care-form [name=status]').selectOption('confirmed');await post(d,'#care-form button[type=submit]','/api/clinician/save');
 await d.locator('[data-action=care-tab][data-tab=followups]').click();await d.locator('#care-form [name=due]').fill('2026-10-28');await d.locator('#care-form [name=focus]').fill('Synthetic follow-up focus');await post(d,'#care-form button[type=submit]','/api/clinician/save');const summary=await post(d,'#doctor-report button[type=submit]','/api/clinician/report');assert.equal(summary.careSummary.plans.length,2);assert.equal(summary.careSummary.feedback.length,2);assert.equal(summary.careSummary.followups.length,1);results.push('Historical feedback, amended plan and follow-up retained in immutable summary');
 await p.locator('[data-action=care-refresh]').click();await p.locator('.feedback-form').waitFor();assert.equal(await p.locator('.feedback-form').count(),1);assert.equal(await p.locator('.feedback-entry').count(),2);
 await p.locator('[data-page=report]').click();const patientReport=await post(p,'#report-form button[type=submit]','/api/report');assert.equal(patientReport.careSummary.feedback.length,2);assert.equal(await p.locator('.care-column').count(),0);results.push('Visit summary is separate from Advice & follow-up; only current plan takes new feedback');
 for(const [page,current] of [[p,patientReport],[d,summary]]){
  const metric=page.locator('#report-paper [data-trace-key=headacheDays]');
  await metric.click();
  const panel=page.locator('#trace-cards');
  await panel.waitFor();
  assert.equal(await panel.locator(':scope > ul > li').count(),current.summary.headacheDays);
  const dates=await panel.locator('li > bdi').allTextContents();
  assert.equal(new Set(dates).size,current.summary.calendar.length);
  assert.ok(dates.every(date=>date>=current.summary.from&&date<=current.summary.to));
  await panel.locator('[data-trace-close]').click();
  assert.equal(await panel.isVisible(),false);
  assert.equal(await panel.locator('li').count(),0);
 }
 results.push('Patient and clinician summary cards open and close date evidence within their own snapshots');
 for(const lang of ['zh','en','es','fr','ru','ar','hi','ur']){
  await d.locator('#clinician-language').selectOption(lang);await p.locator('#language-switch').selectOption(lang);await p.locator('[data-page=advice]').click();await p.locator('[data-action=open-setting][data-setting=access]').click();
  for(const width of [1200,390]){await d.setViewportSize({width,height:850});await p.setViewportSize({width,height:850});for(const page of [p,d]){assert.equal(await page.locator('html').getAttribute('dir'),['ar','ur'].includes(lang)?'rtl':'ltr');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow '+lang+' '+width);assert.ok(!/undefined|\[object Object\]|care_review_|accessScope|workspaceTitle/.test(await page.locator('body').innerText()));}if(out&&width===390){await d.evaluate(()=>scrollTo(0,0));await d.screenshot({path:path.join(out,'clinician-'+lang+'.png')});await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(out,'patient-access-'+lang+'.png')});}results.push(lang+' '+width+' patient/clinician layout and translated labels');}
 }
 const final=await p.evaluate(async()=> (await fetch('/api/state')).json());for(const key of ['days','episodes','medications','preventives'])assert.deepEqual(final.vault[key],initial.vault[key]);results.push('Review and feedback never modify actual diary or medication data');
 await p.locator('[data-action=revoke-doctor]').click();await d.locator('#doctor-diary').waitFor({state:'detached',timeout:6000});results.push('Patient revocation clears the other tab without refreshing or polling');await p.locator('[data-page=advice]').click();assert.equal(await p.locator('#care-connection li').count(),0);assert.equal(await p.locator('#care-connection button').count(),1);results.push('Revocation immediately updates the advice page to the unlinked state');
 await d.locator('[data-action=logout]').click();await d.locator('#doctor-auth').waitFor();assert.equal((await p.evaluate(async()=> (await fetch('/api/state')).json())).user.id,initial.user.id);results.push('Clinician logout leaves patient session intact');
 assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,results,errors},null,2));
}catch(err){errors.push(err.message);process.exitCode=1;console.error(err.stack);}finally{if(out)writeFileSync(path.join(out,'clinician-browser-results.json'),JSON.stringify({passed:results.length,results,errors},null,2));await browser?.close();await app.close();rmSync(directory,{recursive:true,force:true});}
