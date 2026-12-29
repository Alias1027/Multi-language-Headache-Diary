// Optional UI regression with a disposable loopback app and an isolated headless browser.
// node scripts/guided-browser-check.mjs [output-parent]
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
import {LANGUAGES,direction} from '../public/locale-registry.mjs';
import {uiText} from '../public/i18n.mjs';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const outputRoot=process.argv[2] && path.resolve(process.argv[2]);
if(outputRoot)mkdirSync(outputRoot,{recursive:true});
const out=outputRoot && mkdtempSync(path.join(outputRoot,'run-'));
const parent=out||os.tmpdir(),temp=mkdtempSync(path.join(parent,'guided-test-'));
Object.assign(process.env,{TMP:temp,TEMP:temp,TMPDIR:temp});
const results=[],errors=[],batches=[];
let app,browser,page;
try{
  app=createApp({directory:path.join(temp,'synthetic'),port:0,schedule:false,
    deployment:{mode:'local'},asrProvider:{available:false},extractionProvider:{available:false}});
  const origin='http://127.0.0.1:'+await app.listen();
  browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-component-update','--no-proxy-server'],
    ...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  const context=await browser.newContext({viewport:{width:1200,height:850},timezoneId:'Asia/Shanghai',locale:'zh-CN',serviceWorkers:'block'});
  await context.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin)return route.continue();
    errors.push('Blocked non-test origin');
    return route.abort();
  });
  page=await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',dialog=>{errors.push('Unexpected dialog: '+dialog.type());return dialog.dismiss();});
  const isBatch=r=>r.url()===origin+'/api/diary/batch' && r.method()==='POST';
  page.on('request',r=>{if(isBatch(r))batches.push(r.postDataJSON());});
  const vault=()=>page.evaluate(async()=>(await (await fetch('/api/state')).json()).vault);
  const form=page.locator('#unified-diary-form'),review=page.locator('#diary-review');
  const field=name=>form.locator('[name="'+name+'"]');
  const ep=form.locator('.diary-event[data-kind=episodes]').first();
  const med=form.locator('.diary-event[data-kind=medications]').first();
  const fieldStatus=()=>form.locator('#diary-status').textContent();
  const submit=()=>form.locator('button[type=submit]:visible').click();
  const next=()=>page.locator('[data-guide-next]:visible').click();
  const back=()=>page.locator('[data-guide-back]:visible').click();
  const edit=step=>review.locator('[data-guide-edit="'+step+'"]').click();
  const mode=value=>page.locator('[data-guide-mode="'+value+'"]');
  async function blockedAt(control,key,lang='zh'){
    const sent=batches.length;
    await submit();
    assert.equal(await review.isVisible(),false,key+' should be caught before review');
    assert.ok(await control.isVisible() && await control.evaluate(el=>el===document.activeElement),key+' focus');
    assert.equal(await control.getAttribute('aria-invalid'),'true');
    const hint=form.locator('#'+await control.getAttribute('aria-describedby'));
    assert.ok(await hint.isVisible());
    assert.equal(await hint.textContent(),uiText(lang,'diary',key));
    assert.equal(batches.length,sent);
  }
  const shot=async(name,target)=>{
    if(!out)return;
    await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await page.screenshot({path:path.join(out,name+'.png')});
  };
  async function changeChoice(name,value){
    const control=form.locator('input[name="'+name+'"][value="'+value+'"]');
    if(await control.isChecked())return;
    const old=await control.elementHandle();
    await form.locator('label:has(input[name="'+name+'"][value="'+value+'"])').click();
    await page.waitForFunction(el=>!el.isConnected,old);
    assert.ok(await control.isChecked(),name+' '+value);
  }
  async function setDate(date){
    const old=await field('diaryDate').elementHandle();
    await field('diaryDate').fill(date);
    await page.waitForFunction(el=>!el.isConnected,old);
    assert.equal(await field('diaryDate').inputValue(),date);
  }
  async function confirm(date,kinds){
    const old=await form.elementHandle();
    const [response]=await Promise.all([page.waitForResponse(r=>isBatch(r.request())),review.locator('button[data-guide-confirm]').click()]);
    assert.equal(response.status(),200,await response.text());
    assert.equal((await response.json()).count,kinds.length);
    assert.deepEqual(batches.at(-1).records.map(row=>row.kind),kinds);
    assert.equal(batches.at(-1).date,date);
    await page.waitForFunction(el=>!el.isConnected,old);
    await form.waitFor();
    const data=await vault();
    return data.days.find(day=>day.date===date);
  }
  async function language(lang){
    await page.locator('#language-switch').selectOption(lang);
    await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);
    assert.equal(await page.locator('html').getAttribute('dir'),direction(lang));
  }
  async function layout(label,scope){
    await scope.waitFor();
    const over=await scope.evaluate(root=>[document.documentElement,root,...root.querySelectorAll('button,fieldset,.form-grid,summary,[data-pain-map]')]
      .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
      .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]));
    assert.deepEqual(over,[],label+' horizontal overflow');
    assert.doesNotMatch(await scope.innerText(),/\bundefined\b|\[object Object\]/,label);
  }

  await page.goto(origin);
  await page.locator('[data-action=demo]').click();
  await form.waitFor();
  const before=await vault();
  assert.equal(before.synthetic,true);
  assert.equal(await mode('guided').getAttribute('aria-pressed'),'true');
  await field('dailyImpact').waitFor();
  assert.equal(await field('dayPeak').isVisible(),false);
  assert.equal(await field('preventiveTaken').inputValue(),'');
  await setDate('2026-09-26');
  await submit();
  await form.locator('[data-assessment-error=dailyImpact]').waitFor();
  assert.ok(!await review.isVisible());
  assert.equal(batches.length,0);
  assert.deepEqual((await vault()).days,before.days);
  results.push('Guided default and missing mandatory answers block review and save');

  // The synthetic fixture deliberately leaves September 24-26 unrecorded.
  await changeChoice('headache','yes');
  await field('dayPeak').selectOption('8');
  await changeChoice('headache','no');
  assert.ok(!await field('dayPeak').isVisible());
  await changeChoice('headache','yes');
  assert.equal(await field('dayPeak').inputValue(),'8');
  await changeChoice('headache','no');
  await changeChoice('acute','no');
  await field('dailyImpact').selectOption('none');
  await field('preventiveTaken').selectOption('not_applicable');
  await submit();
  await review.waitFor();
  assert.equal(batches.length,0);
  await review.locator('[data-guide-return]').click();
  assert.ok(!await review.isVisible());
  assert.equal(batches.length,0);
  assert.equal(await field('dailyImpact').inputValue(),'none');
  await submit();
  const noPain=await confirm('2026-09-26',['days']);
  assert.equal(noPain.headache,'no');
  assert.equal(noPain.dayPeak,null);
  assert.equal(noPain.acute,'no');
  assert.equal(noPain.preventiveTaken,'not_applicable');
  assert.equal(batches[0].records[0].record.dayPeak??null,null);
  results.push('Day peak survives switching back to yes, but is absent on a saved no-headache day');

  await setDate('2026-09-24');
  await field('dailyImpact').selectOption('unknown');
  await field('preventiveTaken').selectOption('unknown');
  await submit();
  const unknown=await confirm('2026-09-24',['days']);
  for(const field of ['headache','acute','dailyImpact','preventiveTaken'])assert.equal(unknown[field],'unknown',field);
  const afterDays=await vault();
  for(const key of ['episodes','medications','preventives'])assert.deepEqual(afterDays[key],before[key]);
  results.push('Explicit unknown answers remain unknown and no empty events are created');

  const date='2026-09-25';
  await setDate(date);
  await changeChoice('headache','yes');
  assert.equal(await field('dayPeak').inputValue(),'','A peak must not cross dates');
  await field('dayPeak').selectOption('7');
  await field('dailyImpact').selectOption('limited');
  await field('preventiveTaken').selectOption('no');
  await changeChoice('acute','yes');
  assert.ok(!await ep.isVisible() && !await med.isVisible());
  await next();
  await field('start').fill(date+'T10:00');
  await field('intensity').fill('6');
  assert.ok(!await field('reportedDurationMinutes').isVisible());
  await field('durationStatus').selectOption('reported');
  await field('reportedDurationMinutes').fill('45');
  await field('frequencyStatus').selectOption('unknown');
  await next();
  const map=ep.locator('[data-pain-map]');
  const zone=code=>map.locator('label[data-pain-zone="'+code+'"]');
  const left=ep.locator('[name=location][value=left]');
  const temple=ep.locator('[name=location][value=temple]');
  await zone('left').locator('svg').click();
  assert.ok(await left.isChecked());
  await zone('left').locator('span').click();
  assert.ok(!await left.isChecked());
  await left.press('Space');
  await zone('temple').locator('span').click();
  assert.ok(await left.isChecked() && await temple.isChecked());
  await ep.locator('[name=quality][value=pulsating]').check();
  await ep.locator('[name=notes]').fill('Synthetic episode');
  await next();
  assert.ok(!await field('reportedDurationMinutes').isVisible(),'Duration must not appear in the symptom step');
  assert.ok(!await field('symptoms').first().isVisible());
  await field('symptomsStatus').selectOption('present');
  const nausea=ep.locator('[name=symptoms][value=nausea]');
  await nausea.check();
  await field('symptomsStatus').selectOption('unknown');
  assert.ok(await nausea.isVisible() && await nausea.isChecked());
  await field('symptomsStatus').selectOption('present');
  await field('triggersStatus').selectOption('none');
  await field('impact').selectOption('limited');
  await field('precision').selectOption('estimated');
  await field('type').selectOption('attack');
  await next();
  await med.locator('[name=name]').fill('Synthetic dose');
  await med.locator('[name=at]').fill(date+'T10:10');
  await med.locator('[name=dose]').fill('12');
  await med.locator('[name=unit]').selectOption('mg');
  await back();
  assert.ok(await nausea.isChecked());
  await next();
  await med.locator('[name=at]').fill('2026-09-24T23:59');
  await blockedAt(med.locator('[name=at]'),'invalid_diary_date');
  await med.locator('[name=at]').fill(date+'T10:10');
  assert.equal(await med.locator('[name=at]').getAttribute('aria-invalid'),null);
  await form.locator('[data-diary-action=add][data-kind=medications]').click();
  const second=form.locator('.diary-event[data-kind=medications]').nth(1);
  await second.locator('[name=name]').fill('Second synthetic dose');
  await second.locator('[name=at]').fill('2026-09-26T00:00');
  await second.locator('[name=dose]').fill('1');
  await blockedAt(second.locator('[name=at]'),'invalid_diary_date');
  assert.equal(await med.locator('[name=at]').inputValue(),date+'T10:10');
  await second.locator('[data-diary-action=remove]').click();
  await second.waitFor({state:'detached'});
  results.push('A date error focuses the second dose without changing the first one');
  await mode('full').click();
  await field('start').fill('2026-09-24T23:00');
  await field('end').fill(date+'T00:00');
  await blockedAt(field('start'),'invalid_diary_date');
  await field('end').fill(date+'T00:01');
  await submit();
  await review.waitFor();
  await edit('time');
  await field('start').fill(date+'T10:00');
  await field('end').fill('');
  assert.ok(await form.locator('button[type=submit]').isVisible(),'Review is one click from a correction');
  results.push('Wrong-day doses and episodes ending at midnight stop before review, one minute of overlap passes and edits return directly to review');
  await submit();
  await review.waitFor();
  assert.equal(batches.length,2);
  assert.ok((await review.innerText()).includes('Synthetic dose'));
  await edit('pain');
  await map.waitFor();
  assert.ok(await left.isChecked() && await temple.isChecked());
  await ep.locator('[name=quality][value=pressing]').check();
  results.push('SVG, label and keyboard share location fields, symptom detail survives a status change, review opens the requested step');

  await mode('full').click();
  assert.equal(await mode('full').getAttribute('aria-pressed'),'true');
  for(const control of [field('dailyImpact'),field('start'),map,field('impact'),med])await control.waitFor();
  await changeChoice('headache','no');
  await changeChoice('acute','no');
  assert.equal(await field('start').inputValue(),date+'T10:00');
  assert.equal(await med.locator('[name=name]').inputValue(),'Synthetic dose');
  await blockedAt(form.locator('[name=headache]:checked'),'invalid_diary_headache_conflict');
  await changeChoice('headache','yes');
  await blockedAt(form.locator('[name=acute]:checked'),'invalid_diary_medication_conflict');
  await changeChoice('acute','yes');
  assert.equal(await field('dayPeak').inputValue(),'7');
  assert.equal(await med.locator('[name=dose]').inputValue(),'12');
  await field('symptomsStatus').selectOption('none');
  await submit();
  await ep.locator('[data-assessment-error=symptomsStatus]').waitFor();
  assert.equal(batches.length,2);
  assert.ok(!await review.isVisible() && await nausea.isChecked());
  await field('symptomsStatus').selectOption('present');
  await submit();
  await review.waitFor();
  assert.equal(batches.length,2);
  await edit('day');
  await mode('guided').click();
  await field('dailyImpact').waitFor();
  assert.ok(!await ep.isVisible() && !await med.isVisible());
  results.push('Full mode retains populated event and dose fields, rejects conflicting details and opens review before saving');

  for(const lang of LANGUAGES){
    await language(lang);
    await field('dailyImpact').waitFor();
    assert.equal(await field('dayPeak').inputValue(),'7');
    assert.equal(await mode('guided').getAttribute('aria-pressed'),'true');
    if(lang!=='zh')assert.doesNotMatch(await fieldStatus(),/\p{Script=Han}/u,lang+' stale Chinese status');
    for(const width of [1200,390,320]){
      await page.setViewportSize({width,height:840});
      await layout(lang+' '+width+' day',form);
      if(out && width===390 && ['zh','ar'].includes(lang))await shot(lang+'-day',form);
    }
    await next();
    await field('start').waitFor();
    await layout(lang+' 320 time',form);
    assert.ok(await field('reportedDurationMinutes').isVisible() && !await nausea.isVisible(),lang+' time must omit previously answered symptom checkboxes');
    await next();
    await map.waitFor();
    await layout(lang+' 320 pain',form);
    assert.ok(await left.isChecked() && await temple.isChecked());
    assert.ok((await zone('left').locator('span').innerText()).trim());
    if(['zh','ar','ur'].includes(lang))await shot(lang+'-pain',map);
    await next();
    await field('symptomsStatus').waitFor();
    await layout(lang+' 320 symptoms',form);
    assert.ok(await nausea.isVisible() && !await field('reportedDurationMinutes').isVisible(),lang+' symptoms must omit duration');
    await next();
    await med.waitFor();
    await layout(lang+' 320 medication',form);
    await med.locator('[name=at]').fill('2026-09-24T23:59');
    await blockedAt(med.locator('[name=at]'),'invalid_diary_date',lang);
    await layout(lang+' 320 date warning',form);
    await med.locator('[name=at]').fill(date+'T10:10');
    await submit();
    await layout(lang+' 320 review',review);
    assert.ok((await review.innerText()).includes('Synthetic dose'),lang);
    assert.equal(batches.length,2);
    if(['zh','ar'].includes(lang))await shot(lang+'-review',review);
    results.push(lang+' '+direction(lang)+' day 1200/390/320 and all guided steps at 320');
    if(lang!==LANGUAGES.at(-1))await edit('day');
  }

  const saved=await confirm(date,['days','episodes','medications']);
  assert.ok(!await form.locator('button[type=submit]').isVisible(),'A new draft starts with the normal step sequence');
  assert.equal(saved.headache,'yes');
  assert.equal(saved.acute,'yes');
  assert.equal(saved.dayPeak,7);
  const after=await vault();
  assert.equal(after.episodes.length,before.episodes.length+1);
  assert.equal(after.medications.length,before.medications.length+1);
  const episode=after.episodes.find(row=>row.notes==='Synthetic episode');
  assert.deepEqual(episode.location,['left','temple']);
  assert.deepEqual(episode.quality,['pulsating','pressing']);
  assert.deepEqual(episode.symptoms,['nausea']);
  assert.equal(episode.reportedDurationMinutes,45);
  assert.equal(episode.intensity,6);
  assert.equal(after.medications.find(row=>row.name==='Synthetic dose').dose,12);
  assert.deepEqual(after.preventives,before.preventives);
  assert.equal(batches.length,3);
  results.push('Single confirmed batch persists one day, one corrected episode and one dose');

  await changeChoice('headache','no');
  await changeChoice('acute','no');
  await blockedAt(form.locator('[name=headache]:checked'),'invalid_diary_headache_conflict',LANGUAGES.at(-1));
  await changeChoice('headache','unknown');
  await blockedAt(form.locator('[name=acute]:checked'),'invalid_diary_medication_conflict',LANGUAGES.at(-1));
  await changeChoice('acute','unknown');
  await submit();
  await review.waitFor();
  assert.equal(batches.length,3);
  assert.deepEqual(await vault(),after);
  await review.locator('[data-guide-return]').click();
  results.push('Saved episodes and doses conflict with explicit No independently, unknown stays available, no changes without confirmation');

  await page.locator('[data-page=settings]').click();
  const research=page.locator('details[data-setting=research]');
  for(const lang of LANGUAGES){
    await language(lang);
    if(!await research.evaluate(el=>el.open))await research.locator('summary').click();
    await layout(lang+' research',research);
    assert.ok((await research.innerText()).length>(await research.locator('summary').innerText()).length);
    assert.equal(await research.locator('form,input,button').count(),0);
  }
  assert.deepEqual((await vault()).consent,before.consent);
  assert.equal(batches.length,3);
  results.push('Research information opens in eight languages without changing consent or diary records');
  assert.deepEqual(errors,[]);
}catch(error){
  errors.push(error.message);
  process.exitCode=1;
  console.error(error.stack);
  if(out && page && !page.isClosed())await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
}finally{
  const summary={passed:results.length,results,errors,batches:batches.length,scope:'Synthetic isolated desktop Chromium, resized viewports, service workers blocked'};
  if(out)writeFileSync(path.join(out,'guided-browser-results.json'),JSON.stringify(summary,null,2));
  console.log(JSON.stringify({out,...summary},null,2));
  await browser?.close();
  await app?.close();
  assert.equal(path.dirname(path.resolve(temp)),path.resolve(parent));
  assert.ok(path.basename(temp).startsWith('guided-test-'));
  rmSync(temp,{recursive:true,force:true});
}
