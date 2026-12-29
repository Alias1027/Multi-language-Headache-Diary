import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyVault,applyRecord,summarize,previousPeriod,boundary,createReport,validate,toFHIR} from '../server/core.mjs';
import {syntheticVault} from '../server/fixtures.mjs';
import {translations,languages} from '../public/i18n.mjs';
const now='2026-10-10T10:00:00Z';
function vault(){const v=emptyVault('2026-09-01T00:00:00Z');v.enrolled='2026-01-01';return v;}
function ep(id,start,end,more={}){return {id,revision:0,start,end,durationStatus:'from_times',frequencyStatus:'unknown',symptomsStatus:'none',triggersStatus:'none',impact:'unknown',precision:'estimated',type:'attack',durationStatus:end?'from_times':more.endStatus==='unknown'?'unknown':'ongoing',endStatus:'ongoing',intensity:5,location:['left'],quality:['pulsating'],...more};}
function med(id,at,drugClass='triptan',more={}){return {id,revision:0,at,name:'SYNTHETIC',dose:10,unit:'mg',drugClass,...more};}
function add(v,k,r){return applyRecord(v,k,r,'op-'+r.id+'-'+r.revision,now);}
const sum=v=>summarize(v,'2026-09-01','2026-09-28',now);
test('T01: 23/28 daily records, 8 headache days, 5 unknown; separate medication denominator',()=>{const s=sum(syntheticVault());assert.equal(s.statusDays,23);assert.equal(s.coverage,82.1);assert.equal(s.headacheDays,8);assert.equal(s.unknownDays,5);assert.equal(s.acuteDays,5);assert.equal(s.acuteStatusDays,21);assert.equal(s.lateDays,4);assert.equal(s.episodes,7);});
test('T02: cross-midnight episode: 60 minutes, two civil dates, one episode',()=>{const v=vault();add(v,'episodes',ep('a','2026-09-01T23:30:00+08:00','2026-09-02T00:30:00+08:00'));const s=sum(v);assert.equal(s.episodes,1);assert.equal(s.headacheDays,2);assert.equal(s.completedDurations[0].minutes,60);assert.equal(s.statusDays,0);assert.equal(s.clinicalKnownDays,2);});
test('T03: end exactly at midnight does not occupy next day',()=>{const v=vault();add(v,'episodes',ep('a','2026-09-01T23:30:00+08:00','2026-09-02T00:00:00+08:00'));const s=sum(v);assert.equal(s.headacheDays,1);assert.equal(s.completedDurations[0].minutes,30);});
test('T04: same date separate episodes; overlapping pain union is not double-counted',()=>{const v=vault();add(v,'episodes',ep('a','2026-09-01T10:00:00Z','2026-09-01T12:00:00Z'));add(v,'episodes',ep('b','2026-09-01T11:00:00Z','2026-09-01T13:00:00Z'));const s=sum(v);assert.equal(s.episodes,2);assert.equal(s.headacheDays,1);assert.equal(s.completedUnionMinutes,180);});
test('T05: multiple doses one medication day',()=>{const v=vault();add(v,'medications',med('a','2026-09-01T10:00:00Z'));add(v,'medications',med('b','2026-09-01T11:00:00Z'));const s=sum(v);assert.equal(s.medicationEvents,2);assert.equal(s.acuteDays,1);assert.equal(s.byClass.triptan,1);});
test('T06: two classes on same day count once in total',()=>{const v=vault();add(v,'medications',med('a','2026-09-01T10:00:00Z'));add(v,'medications',med('b','2026-09-01T11:00:00Z','nsaid'));const s=sum(v);assert.equal(s.acuteDays,1);assert.equal(s.byClass.triptan,1);assert.equal(s.byClass.nsaid,1);});
test('T07: ongoing and unknown end never fabricate completed duration',()=>{const v=vault();add(v,'episodes',ep('a','2026-09-27T10:00:00Z',null));add(v,'episodes',ep('b','2026-09-26T10:00:00Z',null,{endStatus:'unknown'}));const s=sum(v);assert.equal(s.ongoing,1);assert.equal(s.unknownEnds,1);assert.equal(s.completedDurations.length,0);assert.equal(s.completedUnionMinutes,0);assert.equal(s.headacheDays,3);});
test('T08: negative daily status with positive episode or medication flags conflict',()=>{const v=vault();add(v,'days',{preventiveTaken:'not_applicable',dailyImpact:'unknown',id:'d',revision:0,date:'2026-09-01',headache:'no',acute:'no'});add(v,'episodes',ep('a','2026-09-01T10:00:00Z','2026-09-01T11:00:00Z'));add(v,'medications',med('m','2026-09-01T10:00:00Z'));const s=sum(v);assert.deepEqual(s.conflicts,['2026-09-01']);assert.deepEqual(s.medConflicts,['2026-09-01']);assert.equal(v.days[0].headache,'no');});
test('T09: client operation IDs are idempotent and stale revisions cannot overwrite',()=>{const v=vault(),r=ep('a','2026-09-01T10:00:00Z','2026-09-01T11:00:00Z');add(v,'episodes',r);assert.equal(add(v,'episodes',r).duplicate,true);assert.equal(v.episodes.length,1);assert.throws(()=>applyRecord(v,'episodes',r,'another-op',now),/revision_conflict/);});
test('T10: reports preserve source revision and old snapshots',()=>{const v=syntheticVault(),r1=createReport(v,'2026-09-01','2026-09-28','en',now);v.reports.push(r1);add(v,'days',{...v.days[0],headache:'yes'});const r2=createReport(v,'2026-09-01','2026-09-28','en',now);assert.equal(r2.version,2);assert.equal(r2.sourceRevision,2);assert.equal(r1.summary.headacheDays,8);assert.equal(r2.summary.headacheDays,9);});
test('T11: eight language reports share identical facts, translations have all keys and distinct sides',()=>{const v=syntheticVault(),expected=sum(v);const keys=Object.keys(translations.en).sort();for(const l of Object.keys(languages)){assert.deepEqual(createReport(v,'2026-09-01','2026-09-28',l,now).summary,expected);assert.deepEqual(Object.keys(translations[l]).sort(),keys);assert.notEqual(translations[l].left,translations[l].right);assert.notEqual(translations[l].yes,translations[l].no);assert.ok(Object.values(translations[l]).every(x=>x.trim().length));}});
test('T14a: DST real elapsed duration and civil date boundaries',()=>{const v=vault();v.timezone='America/New_York';add(v,'episodes',ep('a','2026-03-08T01:30:00-05:00','2026-03-08T03:30:00-04:00'));assert.equal(summarize(v,'2026-03-08','2026-03-08',now).completedDurations[0].minutes,60);assert.equal((boundary('2026-03-09',v.timezone)-boundary('2026-03-08',v.timezone))/3600000,23);assert.equal((boundary('2026-11-02',v.timezone)-boundary('2026-11-01',v.timezone))/3600000,25);});
test('T14b: full natural month and Mon-Sun week',()=>{assert.deepEqual(previousPeriod('monthly',now,'Asia/Shanghai'),{from:'2026-09-01',to:'2026-09-30'});assert.deepEqual(previousPeriod('weekly',now,'Asia/Shanghai'),{from:'2026-09-28',to:'2026-10-04'});});
test('T14c: carried-in episode is separate, union duration clipped to report',()=>{const v=vault();add(v,'episodes',ep('a','2026-08-31T23:30:00+08:00','2026-09-01T00:30:00+08:00'));const s=sum(v);assert.equal(s.episodes,0);assert.equal(s.carriedIn,1);assert.equal(s.completedUnionMinutes,30);});
test('T15: missing / delayed followups are not failure or success',()=>{const v=vault();add(v,'medications',med('a','2026-09-01T10:00:00Z'));add(v,'medications',med('b','2026-09-02T10:00:00Z','triptan',{followup:{at:'2026-09-02T14:00:00Z',painFree:'yes'}}));add(v,'medications',med('c','2026-09-03T10:00:00Z','triptan',{followup:{at:'2026-09-03T12:00:00Z',painFree:'no'}}));const r=sum(v).response;assert.equal(r.missing,1);assert.equal(r.outsideWindow,1);assert.equal(r.inWindow,1);assert.equal(r.notPainFree,1);assert.equal(r.painFree,0);});
test('Current day, future and before enrolment excluded from coverage',()=>{const v=vault();v.enrolled='2026-10-08';const s=summarize(v,'2026-10-01','2026-10-31',now);assert.equal(s.eligibleDays,2);assert.equal(s.excludedDays,29);assert.equal(s.coverage,0);assert.equal(s.unknownDays,2);});
test('Validation rejects impossible dates, units, negative doses and event time reversal',()=>{assert.throws(()=>validate('days',{id:'a',date:'2026-02-30',headache:'no',acute:'no'}));assert.throws(()=>validate('medications',med('a','2026-09-01T10:00:00Z','triptan',{dose:-1})));assert.throws(()=>validate('episodes',ep('a','2026-09-01T10:00:00Z','2026-09-01T09:00:00Z')));});
test('FHIR R4 example preserves structured unknown and patient identifier',()=>{const f=toFHIR(syntheticVault(),'SYN-001');assert.equal(f.resourceType,'Bundle');assert.equal(f.entry.length,23);assert.equal(f.entry[22].resource.item[2].answer[0].valueCoding.code,'unknown');assert.equal(f.entry[0].resource.subject.identifier.value,'SYN-001');});
test('Future end/followup, invalid timestamp date and fractional revision are rejected',()=>{assert.throws(()=>validate('episodes',ep('a','2026-10-09T10:00:00Z','2026-10-11T10:00:00Z'),now),/future_record/);assert.throws(()=>validate('medications',med('a','2026-10-09T10:00:00Z','triptan',{followup:{at:'2026-10-11T10:00:00Z',painFree:'yes'}}),now),/future_record/);assert.throws(()=>validate('episodes',ep('a','2026-02-30T10:00:00Z',null),now));assert.throws(()=>validate('days',{id:'a',revision:0.5,date:'2026-09-01',headache:'yes',acute:'no'},now));});
test('Current-day events remain in diary but not complete-day report metrics',()=>{const v=vault();add(v,'episodes',ep('a','2026-10-10T01:00:00Z','2026-10-10T02:00:00Z'));const s=summarize(v,'2026-10-10','2026-10-10',now);assert.equal(v.episodes.length,1);assert.equal(s.episodes,0);assert.equal(s.headacheDays,0);assert.equal(s.eligibleDays,0);assert.equal(s.coverage,null);});

test('Legacy missing responses stay out of the two independent coverage numerators',()=>{
  const v=vault();
  v.days=[{date:'2026-09-01',acute:'yes'},{date:'2026-09-02',headache:'no'}];
  const s=summarize(v,'2026-09-01','2026-09-02',now);
  assert.equal(s.statusDays,1);
  assert.equal(s.unknownDays,1);
  assert.equal(s.acuteStatusDays,1);
  assert.equal(s.coverage,50);
  assert.equal(s.calendar[0].status,'unknown');
});
test('Cross-day overlap uses local dates at both DST transitions and counts offset timestamps once',()=>{
  const v=vault();
  v.timezone='America/New_York';
  for(const [from,to,start,end,hours] of [
    ['2026-03-07','2026-03-09','2026-03-07T23:00:00-05:00','2026-03-09T00:00:00-04:00',24],
    ['2026-10-31','2026-11-02','2026-10-31T23:00:00-04:00','2026-11-02T00:00:00-05:00',26]
  ]){
    v.episodes=[ep('multi',start,end),ep('overlap',start,end)];
    const s=summarize(v,from,to,'2026-11-05T18:00:00Z');
    assert.deepEqual(s.calendar.map(d=>d.episode),[true,true,false]);
    assert.equal(s.episodes,2);
    assert.equal(s.headacheDays,2);
    assert.equal(s.completedUnionMinutes,hours*60);
    const tail=summarize(v,to,to,'2026-11-05T18:00:00Z');
    assert.equal(tail.headacheDays,0);
  }
  v.episodes=[ep('utc-offset','2026-09-02T06:00:00+08:00','2026-09-02T06:30:00+08:00')];
  assert.equal(summarize(v,'2026-09-01','2026-09-01',now).episodes,1);
});


