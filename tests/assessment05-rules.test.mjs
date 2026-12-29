import test from 'node:test'
import assert from 'node:assert/strict'
import {getPages,getSafety,checkPage,summarizePage,diaryEvidence} from '../public/assessment05.mjs'

test('0.5 • 14 review sections have parallel question types and stable choice codes',()=>{
  const zh=getPages('zh'), en=getPages('en')
  assert.deepEqual(zh.map(p=>p.fields.length),[38,44,25,33,66,46,37,30,45,19,28,12,16,18])
  assert.match(getSafety('zh'),/急诊/)
  assert.match(getSafety('en'),/emergency/)
  for(const p of zh) {
    const other=en[p.id-1]
    assert.notEqual(p.title,other.title)
    assert.equal(checkPage(p.id,{}),'')
    assert.equal(new Set(p.fields.map(f=>f.key)).size,p.fields.length)
    for(const [j,f] of p.fields.entries()){
      const e=other.fields[j]
      assert.ok(f.label && f.group && e.label && e.group)
      assert.equal(e.key,f.key)
      assert.equal(e.type,f.type)
      assert.deepEqual(e.options.map(x=>x.value),f.options.map(x=>x.value))
      assert.equal(new Set(f.options.map(x=>x.value)).size,f.options.length)
      assert.doesNotMatch(e.label+e.group,/[\u4e00-\u9fff]/u)
      for(const [i,o] of f.options.entries()) {
        assert.ok(e.options[i].label && o.label)
        assert.equal(checkPage(p.id,{[f.key]:f.type==='multi'?[o.value]:o.value}),'',f.key)
      }
    }
  }
})
test('0.5 • absence, contradictions and dates are distinct',()=>{
  const bad=(p,a,k)=>assert.equal(checkPage(p,a),k)
  bad(1,{warnings:['fever','none']},'warnings')
  bad(1,{allergy:'invalid'},'allergy')
  bad(1,{age:'17'},'age')
  bad(1,{role:'x'.repeat(241)},'role')
  bad(1,{age:'30',onsetAge:'31'},'onsetAge')
  bad(2,{month1:'2024-12',month2:'2025-01',month3:'2025-02',H3:'≈29'},'H3')
  bad(2,{month1:'2024-02',H1:'≈29',M1:'U',A1:'0',drug1m1:'0'},'')
  bad(2,{month1:'2024-02',month3:'2024-03'},'month3')
  bad(2,{H1:'2',M1:'3'},'M1')
  bad(2,{A1:'4',two1:'5'},'two1')
  bad(2,{A1:'4',drug1m1:'3',drug2m1:'4'},'')
  bad(4,{p4Days:'0',p4DaysUnknown:['u']},'p4DaysUnknown')
  bad(5,{p5d1H:'n',p5d1F:'3'},'p5d1F')
  bad(5,{p5d1H:'n',p5d1N:'4'},'p5d1N')
  bad(5,{p5d1N:'0',p5d1NU:['u']},'p5d1N')
  bad(5,{weekFrom:'2026-02-29'},'weekFrom')
  bad(5,{weekFrom:'2024-02-29',p5d2Date:'2024-03-01'},'')
  bad(5,{p5d1Date:'2026-02-21',p5d3Date:'2026-02-21'},'p5d3Date')
  bad(6,{p6Med:'n',p6Dose1How:'oral'},'p6Med')
  bad(6,{p6Rescue24:'y',p6Rescue48:'n'},'p6Rescue48')
  bad(7,{p7Start:'11',p7NoPain:['n']},'p7NoPain')
  bad(8,{p8DaysPlanned:'3',p8DaysFull:'4'},'p8DaysFull')
  bad(8,{p8From:'2026-11-10',p8To:'2026-11-09'},'p8To')
  bad(9,{p9Abv:'105'},'p9Abv')
  bad(9,{p9CoffeeDays:'8'},'p9CoffeeDays')
  bad(10,{p10Had:'scheduled',p10Types:['ct']},'p10Types')
  bad(10,{p10Scan1Records:['report','recall']},'p10Scan1Records')
  bad(11,{sleepDays:'32'},'sleepDays')
  bad(13,{regions:['tem','u']},'regions')
  bad(14,{from:'2026-03-08',to:'2026-03-10',acuteDays:'4'},'acuteDays')
  bad(14,{from:'2026-03-08',to:'2026-03-07'},'to')
  bad(14,{headDays:'NA',acuteDays:'≈4',lostDays:'U'},'')
})
test('0.5 • sleep and mood pairs retain direction, zero and missing data',()=>{
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
    const a=String(i),b=String(j)
    const s=summarizePage(11,{S1:a,S2:b},'en')
    assert.ok(s[0].includes('= '+(i+j)+' / 8'))
    if(i<4 && j<4)for(const k of ['A','D']){
      const r=summarizePage(12,{[k+'1']:a,[k+'2']:b},'en')
      assert.ok(r.some(v=>v.includes('= '+(i+j)+' / 6')))
      assert.equal(r.filter(v=>v.includes('further discussion')).length,i+j>=3?1:0)
      assert.equal(r.filter(v=>v.includes('no score')).length,1)
    }
  }
  assert.match(summarizePage(11,{S1:'u',S2:'0'})[0],/未计分/)
  assert.match(summarizePage(11,{S1:'4',S2:'na'})[0],/未计分/)
  assert.equal(summarizePage(12,{A1:'0',D2:'2'}).filter(x=>x.includes('未计分')).length,2)
})
test('0.5 • follow-up example 6 of 22 known, six gaps, separate acute status, no inference',()=>{
  const days=Array.from({length:22},(_,i)=>({date:'2026-02-'+String(i+1).padStart(2,'0'),headache:i<6?'yes':'no',acute:'unknown'}))
  days.push({date:'2026-02-24',headache:'unknown',acute:'yes'})
  const a=diaryEvidence({days},'2026-02-01','2026-02-28','en')
  assert.match(a[1],/6 \/ 22.*78.6%.*6 unknown.*6–12/)
  assert.match(a[2],/1 \/ 1.*27 unknown/)
  days.push(days[0])
  assert.match(diaryEvidence({days},'2026-02-01','2026-02-28')[1],/5 \/ 21/)
  assert.doesNotMatch(diaryEvidence({days:[]},'2026-02-01','2026-02-28').join(''),/0 \/ 0|NaN/)
  assert.deepEqual(diaryEvidence({days},'2026-02-01','2026-02-29'),[])
  const weekly=summarizePage(5,{p5d1H:'y',p5d1N:'7',p5d1F:'2',p5d2H:'n',p5d2N:'0',p5d2F:'0',p5d3F:'na',p5d4F:'u',p5d5H:'y'},'en')
  assert.match(weekly.join('\n'),/Mean peak.*7.0.*1 \/ 2/)
  assert.match(weekly.join('\n'),/U 1 · NA 1.*blank 3/)
  assert.match(weekly.at(-1),/1 \/ 2/)
  const plan={p8DaysPlanned:'5',p8DaysFull:'2',p8DaysPartial:'1',p8DaysMissed:'1',p8DaysUnknown:'1'}
  assert.match(summarizePage(8,plan,'en')[0],/2 \/ 4/)
})
test('0.5 • 30 h return splits endpoints, unconfirmed headache and off-time checks cannot establish success',()=>{
  const a={p6Med:'y',p6Peak:'5',p6Dose1At:'2026-10-10 08:00',p6At2:'2026-10-10 10:00',p6Pain2:'0',p6Rescue2:'n',
    p6At24:'2026-10-11 08:00',p6Stopped24:'y',p6Return24:'n',p6Rescue24:'n',
    p6At48:'2026-10-12 08:00',p6Stopped48:'y',p6Return48:'y',p6Rescue48:'n',p6ReturnAt:'2026-10-11 14:00'}
  const x=(delta={})=>summarizePage(6,{...a,...delta},'en')
  assert.match(x()[1],/24 h sustained freedom Y · Relapse N/)
  assert.match(x()[2],/48 h sustained freedom N · Relapse Y/)
  assert.match(x({p6ReturnAt:'2026-10-10 09:00'})[2],/Relapse U/)
  assert.match(x({p6Peak:'0'})[0],/not confirmed/)
  assert.match(x({p6At2:'2026-10-10 10:05'})[0],/rescue U/)
  assert.match(x({p6Pain2:'5'})[2],/freedom N · Relapse NA/)
})
