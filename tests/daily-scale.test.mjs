import {reportHTML} from '../public/report-view.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {copy,dailyScale,dailyScaleRows} from '../public/daily-scale.mjs';
import {emptyVault,applyRecord,createVisitReport} from '../server/core.mjs';
const now='2026-11-09T00:00:00Z';
const day={id:'diary-scale-fixture',revision:0,date:'2026-11-05',headache:'yes',dailyImpact:'limited',acute:'no',preventiveTaken:'unknown'};

test('daily observations retain a peak on legacy edit and support explicit clearing and correction',async()=>{
  const store=emptyVault(now);store.enrolled='2026-11-01';
  const write=(row,op)=>applyRecord(store,'days',row,op,now).record;
  assert.equal(write({...day,dayPeak:7},'scale1').dayPeak,7);
  assert.equal(write({...day,revision:1},'scale2').dayPeak,7);
  assert.equal(write({...day,revision:2,dayPeak:null},'scale3').dayPeak,null);
  for(const invalid of [0,11,3.5,'6'])assert.throws(()=>write({...day,revision:3,dayPeak:invalid},'bad'),/invalid_day_assessment/);
  write({...day,revision:3,dayPeak:4},'scale4');
  assert.equal(write({...day,revision:4,headache:'no'},'scale5').dayPeak,null);
});

test('daily instrument keeps independent observed denominators and skips unknown peaks',()=>{
  const days=[{...day,dayPeak:7},{date:'2026-11-06',headache:'yes',dailyImpact:'unable',acute:'yes'},{date:'2026-11-07',headache:'no',dailyImpact:'none',acute:'unknown'},{date:'2026-11-08',headache:'unknown',dailyImpact:'unknown',acute:'no'},{date:'2026-11-09',headache:'yes',dayPeak:10}];
  const dates=new Set(['2026-11-04','2026-11-05','2026-11-06','2026-11-07','2026-11-08']);
  const profile=dailyScale(days,dates);
  assert.deepEqual(profile,{version:1,eligible:5,known:3,headache:2,rated:1,meanPeak:7,impactKnown:3,limited:1,unable:1,acuteKnown:3,acute:1});
  for(const l of Object.keys(copy)){
    assert.deepEqual(Object.keys(copy[l]),Object.keys(copy.en));
    const rows=dailyScaleRows(profile,l);assert.equal(rows[2].value,'7');assert.equal(rows[3].value,'1 / 2');
    assert.ok(dailyScaleRows(dailyScale([],new Set()),l).every(row=>row.value==='—'));
  }
});
test('visit report uses only complete enrolled local dates and keeps an immutable snapshot',()=>{
 const v=emptyVault(now);v.enrolled='2026-11-05';v.days=[{...day,dayPeak:7}];
 const report=createVisitReport(v,'2026-11-01','2026-11-10','ur',now);
 assert.equal(report.dailyScale.eligible,4);assert.equal(report.dailyScale.meanPeak,7);
 v.days[0].dayPeak=3;assert.equal(report.dailyScale.meanPeak,7);
});
test('All eight report languages distinguish unavailable ratios from measured zeros',()=>{
  const now='2026-08-02T09:00:00Z';
  const v=emptyVault(now);
  v.enrolled='2026-08-01';
  for(const language of Object.keys(copy)){
    const empty = createVisitReport(v,'2026-08-02','2026-08-02',language,now);
    const html=reportHTML(empty);
    assert.doesNotMatch(html,/(?<![\d.])0\s*\/\s*0(?![\d.])|undefined|NaN/);
    assert.equal((html.match(/class="number numeric">—</g)||[]).length,4);
    const day = createVisitReport(v,'2026-08-01','2026-08-01',language,now);
    const shown=reportHTML(day);
    assert.match(shown,/0\s*\/\s*1/);
    assert.doesNotMatch(shown,/(?<![\d.])0\s*\/\s*0(?![\d.])/);
    day.summary.response={painFree:0,inWindow:2,missing:0,outsideWindow:0,functionRecovered:0,functionKnown:3};
    day.summary.preventiveAdherence={yes:0,no:4};
    const zeros = reportHTML(day);
    for(const denominator of [2,3,4])assert.ok(zeros.includes('0 / '+denominator));
  }
});

