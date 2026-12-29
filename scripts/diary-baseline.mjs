// Fixed synthetic inputs. Expected digests were taken from the prior local build.
// Timing is reported separately: CPU load must not turn a clinical result into a pass or a fail.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {summarize,addDays,emptyVault,createVisitReport,LANGUAGES} from '../server/core.mjs';
import {groupDates,cardMetrics,dailyMetrics} from '../public/visit-trace.mjs';

const outputs={
  "28": "6d189c7723634cac01767835b696c938fcd3f5601e1264abefa5b924c887a456",
  "180": "c9e91c961eb1d304c9bd772cf46de85ce331a983ac81244222891e3ce832c19e",
  "365": "992edceb318bb7bf3613f16acf0a5a9992484438b8e01e49a0b030407a3830e8"
};
const timezoneDigest='5c4a2b4db27f5a25babb13466ce86127ee8d0498159999389be44def4ce0d448';
function checkDates(report){
  const s=report.summary,d=report.dailyScale;
  const expected=[s.headacheDays,s.episodes,s.acuteDays,s.statusDays,d.known,d.headache,d.rated,d.rated,d.limited,d.unable,d.acute];
  for(const [i,key] of [...cardMetrics,...dailyMetrics].entries()){
    const {included,missing,other}=groupDates(report,key);
    const count=key==='newEpisodes'?included.reduce((a,day)=>a+day.starts,0):included.length;
    assert.equal(count,expected[i],key+' dates must reproduce the numerator');
    assert.equal(included.length+missing.length+other.length,s.eligibleDays);
    if(key==='avgPeak')assert.equal(included.length?Math.round(included.reduce((a,day)=>a+day.peak,0)*10/included.length)/10:null,d.meanPeak);
  }
}

export function compatibility(){
const hash=createHash('sha256');
const zones=['Asia/Shanghai','Asia/Kolkata','Asia/Karachi','America/New_York','Europe/Paris','Australia/Lord_Howe','Pacific/Apia','America/Santiago'];
const dates=['2026-03-05','2026-10-28','2026-04-03','2026-09-04'];
let comparisons=0;
for(const zone of zones)for(const start of dates){
 const v=emptyVault();v.timezone=zone;v.enrolled=addDays(start,-7);
 const at=(d,h)=>new Date(Date.parse(start+'T00:00:00Z')+d*86400000+h*36e5).toISOString();
 for(let i=0;i<12;i++){
  const date=addDays(start,i);
  if(i%3)v.days.push({date,headache:i%2?'yes':'unknown',acute:'no',dailyImpact:'unknown'});
  const endStatus=['ended','ongoing','unknown','ended'][i%4];
  const time=at(i-2,i*3%24);
  v.episodes.push({id:String(i),start:time,endStatus,end:endStatus==='ended'?at(i+1,i*3%24):null,intensity:i%10+1});
  v.medications.push({at:time,drugClass:'other',name:'sample'});
 }
 for(const interval of [[0,6],[2,8],[-1,9]]){
  const args=[v,...interval.map(n=>addDays(start,n)),at(8,12)];
  const summary=summarize(...args);
  hash.update(JSON.stringify(summary));
  const report=createVisitReport(v,args[1],args[2],LANGUAGES[comparisons%8],args[3]);
  checkDates(report);
  const calendar=report.summary.calendar.map(({date,status,episode,medication,conflict})=>({date,status,episode,medication,conflict}));
  assert.deepEqual({...report.summary,calendar},summary);
  comparisons++;
 }
}

 const digest=hash.digest('hex');
 assert.equal(digest,timezoneDigest,'Date results have changed; review the change before replacing the baseline.');
 return {zones:zones.length,comparisons,digest};
}
export function measure(){
 const results=[];
for(const [length,events,runs] of [[28,12,5],[180,60,3],[365,100,3]]) {
 const v=emptyVault('2024-01-01T00:00:00Z'); v.timezone='America/New_York';v.enrolled='2024-01-01';
 for(let i=0;i<length;i++){
  const date=addDays(v.enrolled,i);
  if(i%5)v.days.push({date,headache:i%3?'no':'yes',acute:i%7?'no':'yes',dailyImpact:'unknown'});
 }
 for(let i=0;i<events;i++){
  const d=addDays(v.enrolled,Math.floor(i*length/events));
  const start=d+'T18:00:00.000Z';
  v.episodes.push({id:'attack-'+i,start,end:i%15===0?null:new Date(Date.parse(start)+(i%13===0?16:2)*36e5).toISOString(),endStatus:i%30===0?'ongoing':'unknown',intensity:i%10+1});
 }
 const args=[v,v.enrolled,addDays(v.enrolled,length-1),'2025-02-01T00:00:00Z'];
 const times=[];let s;
 for(let i=0;i<runs;i++){const t=performance.now();s=summarize(...args);times.push(Number((performance.now()-t).toFixed(2)))}

 const sha=createHash('sha256').update(JSON.stringify(s)).digest('hex');
 assert.equal(sha,outputs[length],length+' day summary digest');
 results.push({length,events,times,medianMs:[...times].sort((a,b)=>a-b)[Math.floor(times.length/2)],sha});
}
return results;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const compatibilityChecks=compatibility(),timings=measure();
  if(process.argv[2]){
    const prior=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''));
    assert.equal(prior.compatibilityChecks.digest,timezoneDigest);
    for(const row of timings){
      const ref=prior.timings.find(old=>old.length===row.length && old.events===row.events);
      assert.ok(ref&&ref.sha===row.sha&&Number.isFinite(ref.medianMs)&&ref.medianMs>0,'Baseline is incompatible');
      row.medianChangePercent=Math.round((row.medianMs/ref.medianMs-1)*1000)/10;
    }
  }
  console.log(JSON.stringify({node:process.version,platform:process.platform,compatibilityChecks,timings},null,2));
}
