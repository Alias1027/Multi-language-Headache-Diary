import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyVault,createVisitReport,createReport,LANGUAGES} from '../server/core.mjs';
import {cardMetrics,dailyMetrics,groupDates,hasTrace,traceHTML,traceCopy} from '../public/visit-trace.mjs';
import {compatibility} from '../scripts/diary-baseline.mjs';
import {reportHTML} from '../public/report-view.mjs';

test('The standard 96-case baseline preserves all previous date totals and reconciles the eleven drill-downs',()=>{
  const result=compatibility();
  assert.equal(result.comparisons,96);
  assert.equal(result.zones,8);
});

const now='2026-09-06T04:15:00Z';
const at=(day,hour)=>'2026-09-0'+day+'T'+hour+':00+08:00';
function fixture(){
 const v=emptyVault(now);
 v.enrolled='2026-09-01';
 v.days=[
  {date:'2026-09-01',headache:'no',acute:'no',dailyImpact:'none'},
  {date:'2026-09-02',headache:'yes',acute:'yes',dailyImpact:'limited',dayPeak:8,notes:'PRIVATE-A'},
  {date:'2026-09-03',headache:'unknown',acute:'yes',dailyImpact:'unknown'},
  {date:'2026-09-05',headache:'yes',acute:'unknown',dailyImpact:'unable'},
  {date:'2026-09-06',headache:'yes',acute:'yes',dayPeak:7}
 ];
 v.episodes=[
  {id:'a',start:'2026-08-31T23:50:00+08:00',end:at(1,'03:00')},
  {id:'b',start:at(2,'10:00'),end:at(2,'11:00')},
  {id:'c',start:at(2,'22:00'),end:at(3,'00:00')},
  {id:'d',start:at(3,'13:00'),end:at(4,'11:00')},
  {id:'e',start:at(4,'13:00'),endStatus:'unknown'},
  {id:'f',start:at(6,'09:00'),endStatus:'ongoing'}
 ];
 v.medications=[{at:at(1,'12:00'),name:'PRIVATE-B'},{at:at(1,'13:00')},{at:at(4,'08:00')}];
 return v;
}
const visit=(v,lang='zh')=>createVisitReport(v,'2026-08-30','2026-09-07',lang,now);
test('Evidence is date-scoped, deduplicated, and preserves contradictions and the original revision',()=>{
 const v=fixture(),r=visit(v),s=r.summary;
 const days=k=>groupDates(r,k).included;
 assert.ok(hasTrace(r));
 assert.deepEqual(s.calendar.map(d=>d.date.slice(-2)),['01','02','03','04','05']);
 assert.equal(s.calendar[0].continued,true);
 assert.equal(s.calendar[1].starts,2);
 assert.equal(s.calendar[2].continued,undefined,'an episode ending at midnight contributes no carry-in');
 assert.ok(s.calendar[3].continued && s.calendar[3].starts===1);
 assert.equal(s.calendar[4].continued,undefined);
 assert.equal(days('headacheDays').length,5);
 assert.equal(days('headDays').length,2);
 assert.equal(days('newEpisodes').length,3);
 assert.equal(days('newEpisodes').reduce((a,d)=>a+d.starts,0),4);
 assert.equal(days('acuteDays').length,4);
 assert.equal(days('acute').length,2);
 assert.equal(days('coverage').length,3);
 assert.equal(groupDates(r,'coverage').missing.length,2);
 assert.equal(days('avgPeak')[0].peak,8);
 assert.equal(days('peakKnown').length,1);
 assert.equal(days('limited').length,1);
 assert.equal(days('unable').length,1);
 for(const key of ['headacheDays','acuteDays'])assert.match(traceHTML(r,key),/class="trace-review"/);
 assert.doesNotMatch(JSON.stringify(s.calendar),/PRIVATE/);
 const original=JSON.stringify(s.calendar);
 v.days[1].dayPeak=6; v.episodes.length=0;
 assert.equal(JSON.stringify(s.calendar),original);
 assert.equal(visit(v).summary.calendar[1].peak,6);
});
test('Only fresh local visits offer trace controls. Legacy, shared and previous-period payloads do not grow extra fields',()=>{
 const v=fixture(),report=visit(v),remote=createReport(v,'2026-09-01','2026-09-05','en',now);
 for(const row of [...remote.summary.calendar,...report.previous.calendar])assert.deepEqual(Object.keys(row),['date','status','episode','medication','conflict']);
 assert.equal(remote.visitEvidenceVersion,undefined);
 assert.doesNotMatch(reportHTML(remote),/data-trace-key/);
 assert.equal(groupDates(remote,'coverage'),null);
 assert.equal(traceHTML(report,'constructor'),'');
 const changed=structuredClone(report);
 changed.summary.calendar[1].date='2026-10-01';
 assert.equal(traceHTML(changed,'headacheDays'),'');
 delete report.visitEvidenceVersion;
 assert.doesNotMatch(reportHTML(report),/data-trace-key/);
 assert.match(reportHTML(report),/重新生成摘要/);
});
test('Each of the eight languages exposes all eleven trace actions without hidden cross-period dates',()=>{
 for(const l of LANGUAGES){
  const report=visit(fixture(),l);
  assert.deepEqual(Object.keys(traceCopy[l]),Object.keys(traceCopy.en));
  const html=reportHTML(report);
  assert.equal((html.match(/data-trace-key=/g)||[]).length,11);
  for(const k of [...cardMetrics,...dailyMetrics]){
   const detail=traceHTML(report,k);
   assert.equal((detail.match(/<li>/g)||[]).length,5);
   assert.ok(detail.includes(traceCopy[l].close));
   assert.doesNotMatch(detail,/undefined|NaN|2026-08|2026-09-06|PRIVATE/);
  }
 }
});
