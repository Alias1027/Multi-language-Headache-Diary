// Runs against a new synthetic database and an ephemeral browser profile.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../server/main.mjs';
import {LANGUAGES,direction} from '../public/locale-registry.mjs';
import {cardMetrics,dailyMetrics,traceCopy,groupDates} from '../public/visit-trace.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.argv[2];
if(out)mkdirSync(out,{recursive:true});
const temp=mkdtempSync(path.join(os.tmpdir(),'diary-visit-ui-'));
const app=createApp({directory:temp,port:0,schedule:false});
const results=[],errors=[];
let browser;
try{
  const base='http://127.0.0.1:'+await app.listen();
  browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  const page=await browser.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(base);
  await page.locator('[data-action=demo]').click();
  await page.locator('.voice-launcher').waitFor();
  const userId=await page.evaluate(async()=> (await (await fetch('/api/state')).json()).user.id);
  const user=app.store.get(userId);
  user.vault.days[1].dayPeak=7;
  user.vault.days[1].dailyImpact='limited';
  user.vault.days[7].headache='no';
  user.vault.medications[0].adverse='LongUnbrokenSyntheticText'.repeat(9);
  app.store.save(user);
  const paper=page.locator('#report-paper');
  for(const lang of LANGUAGES){
    await page.setViewportSize({width:1200,height:850});
    await page.locator('#language-switch').selectOption(lang);
    await page.locator('[data-page=report]').click();
    await page.locator('#report-language').selectOption(lang);
    const response=page.waitForResponse(r=>r.url().endsWith('/api/report')&&r.request().method()==='POST');
    await page.locator('#report-form button[type=submit]').click();
    const report=await(await response).json();
    assert.equal(report.language,lang);
    assert.equal(report.visitEvidenceVersion,1);
    await page.locator('#report-paper[data-trace-report="'+report.id+'"] [data-trace-key=headacheDays]').waitFor();
    assert.equal(await paper.getAttribute('dir'),direction(lang));
    for(const width of [1200,390,320]){
      const spec=lang+' '+width;
      await page.setViewportSize({width,height:820});
      const ratio=paper.locator('[data-trace-key=coverage] small bdi');
      assert.equal(await ratio.textContent(),'23 / 28');
      assert.ok(await ratio.evaluate(el=>{
        const range=document.createRange(),node=el.firstChild;
        const position=i=>{range.setStart(node,i);range.setEnd(node,i+1);return range.getBoundingClientRect();};
        const a=position(0),b=position(node.length-1);
        return a.top<b.top || a.left<b.left;
      }),spec+' numerator must precede denominator');
      for(const key of (width===390?[...cardMetrics,...dailyMetrics]:['headacheDays','newEpisodes','acuteDays','coverage','peakKnown'])){
        const control=paper.locator('[data-trace-key='+key+']');
        await control.click();
        assert.equal(await control.getAttribute('aria-expanded'),'true',spec+' '+key);
        const panel=paper.locator('.visit-trace:not([hidden])');
        assert.equal(await panel.count(),1);
        const expected=groupDates(report,key).included.map(d=>d.date);
        assert.deepEqual(await panel.locator(':scope > ul > li > bdi').allTextContents(),expected,spec+' '+key);
        assert.ok((await panel.innerText()).includes(traceCopy[lang].snapshot));
        if(key==='headacheDays'){
          assert.equal(await panel.locator('.trace-review').count(),1);
          if(out && (width===320||width===1200)){
            await page.screenshot({path:path.join(out,lang+'-'+width+'.png')});
          }
          if(width===390){
            await page.emulateMedia({media:'print'});
            assert.ok(!await panel.isVisible());
            await page.emulateMedia({media:'screen'});
          }
        }
        const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.visit-trace:not([hidden]),.trace-card,.trace-row')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className+' '+el.scrollWidth+'/'+el.clientWidth));
        assert.deepEqual(overflow,[],spec+' '+key);
      }
      await paper.locator('.visit-trace:not([hidden]) [data-trace-close]').click();
      assert.equal(await paper.locator('[aria-expanded=true][data-trace-key]').count(),0);
      assert.ok(await paper.locator('[data-trace-key]:focus').count());
      await paper.locator('.report-details').first().evaluate(el=>{el.open=true;});
      assert.ok((await paper.innerText()).includes('LongUnbrokenSyntheticText'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),spec+' report overflow with long text');
      await paper.locator('.report-details').first().evaluate(el=>{el.open=false;});
      results.push(spec);
    }
    await page.locator('[data-page=patient]').click();
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:results.length,results,errors,scope:'Synthetic patient visit summary, desktop Chrome and mobile viewports'},null,2));
} finally {
  await browser?.close();
  await app.close();
  assert.equal(path.dirname(path.resolve(temp)),path.resolve(os.tmpdir()));
  assert.ok(path.basename(temp).startsWith('diary-visit-ui-'));
  rmSync(temp,{recursive:true,force:true});
}
