import {traceCopy,hasTrace,tracePanel,dailyMetrics} from './visit-trace.mjs';
import {copy as scaleCopy,dailyScaleRows} from './daily-scale.mjs';
import {accessText} from './care-access-i18n.mjs';
import {translate,direction} from './i18n.mjs';
import {workspaceText} from './workspace-i18n.mjs';
import {assessmentText} from './episode-assessment.mjs';
import {renderCareReport} from './care-report-ui.mjs';
const e=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
function ratio(value,total) {
  return total > 0 && Number.isFinite(value) ? value + ' / ' + total : '—';
}

export function metrics(s,language,trace=false,illustration=null) {
  const T = key => translate(language,key);
  const items = [
    ['headacheDays',s.headacheDays,'countNote'],
    ['newEpisodes',s.episodes,'source'],
    ['acuteDays',s.acuteDays,'metricNote'],
    ['coverage',s.coverage == null ? '—' : s.coverage+'%','statusDays']
  ];
  const cards = items.map(([label,value,note]) => {
    const detail = label === 'coverage' ? ' <bdi dir="ltr">'+e(ratio(s.statusDays,s.eligibleDays))+'</bdi>' : '';
    const number = s.eligibleDays === 0 ? '—' : value;
    const body = `<span class="label">${e(T(label))}</span><span class="number numeric">${e(number)}</span><small>${e(T(note))}${detail}</small>`;
    return trace ? `<button type="button" class="metric trace-card" data-trace-key="${label}" aria-expanded="false" aria-controls="trace-cards">${body}<span class="trace-link">${e(traceCopy[language].show)}</span></button>` : '<div class="metric">'+(illustration?illustration(({headacheDays:'weather',newEpisodes:'calendar',acuteDays:'pill',coverage:'activity'})[label]):'')+body+'</div>';
  });
  return '<div class="metrics">'+cards.join('')+'</div>'+(trace?tracePanel('trace-cards'):'');
}

function dailyTable(report,trace) {
  if(report.dailyScale?.version!==1)return '';
  const lang=report.language;
  const rows=dailyScaleRows(report.dailyScale,lang).map((row,index)=>{
    const title=trace ? `<button type="button" class="trace-row" data-trace-key="${dailyMetrics[index]}" aria-controls="trace-days" aria-expanded="false">${e(row.label)} <span class="trace-link">${e(traceCopy[lang].show)}</span></button>` : e(row.label);
    return `<tr><th scope="row">${title}</th><td><bdi dir="ltr">${e(row.value)}</bdi></td></tr>`;
  }).join('');
  return `<section><h2>${e(scaleCopy[lang].title)}</h2><table class="data-table daily-trace"><tbody>${rows}</tbody></table>${trace?tracePanel('trace-days'):''}</section>`;
}

export function reportHTML(r){const trace=hasTrace(r), L=r.language,T=k=>accessText(L,k)??assessmentText(L,k)??workspaceText(L,k)??translate(L,k),s=r.summary,p=r.previous;const pairs=[['statusDays',ratio(s.statusDays,s.eligibleDays)],['unknownDays',s.unknownDays],['clinicalDays',s.clinicalKnownDays],['acuteCoverage',ratio(s.acuteStatusDays,s.eligibleDays)],['lateDays',s.lateDays],['conflicts',T('headacheDays')+' '+s.conflicts.length+' · '+T('acuteDays')+' '+s.medConflicts.length],['carriedIn',s.carriedIn],['ongoing',s.ongoing],['missingEnds',s.unknownEnds],['duration',s.completedUnionMinutes],['impact',Object.entries(s.impact).map(([key,value])=>T(key)+': '+value).join(' · ')],['maxIntensity',(s.maxIntensity??'—')+' / '+(s.averageIntensity??'—')],['medEvents',s.medicationEvents],['migraine',s.patientMigraineDays],['preventiveTaken',s.preventiveAdherence?ratio(s.preventiveAdherence.yes,s.preventiveAdherence.yes+s.preventiveAdherence.no):'—']];
if(s.dailyImpact)pairs.push(['dailyImpact',Object.entries(s.dailyImpact).map(([key,value])=>(key==='unknown'?T('answerUnknown'):T(key))+': '+value).join(' · ')]);
return `<article class="report-paper" id="report-paper" data-trace-report="${e(r.id)}" lang="${L}" dir="${direction(L)}"><div class="report-header"><span class="eyebrow">HEADACHE DIARY / ${e(T('lab'))}</span><h1>${e(T('report'))}</h1><p class="numeric">${s.from} → ${s.to} · ${e(s.timezone)}</p><p class="muted">${e(T('revision'))}: ${r.sourceRevision} · ${e(T('version'))}: ${s.ruleVersion}/${r.glossaryVersion} · ${e(T('generated'))}: <bdi>${e(r.createdAt)}</bdi></p>${r.synthetic?`<span class="badge warn">${e(T('synthetic'))}</span>`:''}</div>${metrics(s,L,trace)}${!trace&&s.eligibleDays?`<p class="muted no-print">${e(traceCopy[L].legacy)}</p>`:''}${dailyTable(r,trace)}<details class="report-details"><summary>${e(T('reportDetails'))}</summary><div class="pair"><section><h3>${e(T('daily'))}</h3><table class="data-table"><tbody>${pairs.map(([k,v])=>`<tr><td>${e(T(k))}</td><td class="numeric">${typeof v==='string'&&v.includes(' / ')?`<bdi dir="ltr">${e(v)}</bdi>`:e(v)}</td></tr>`).join('')}</tbody></table></section><section><h3>${e(T('response'))}</h3><table class="data-table"><tbody>${[['painFreeCount',ratio(s.response.painFree,s.response.inWindow)],['missing',s.response.missing],['outsideWindow',s.response.outsideWindow],['functionRecovered',ratio(s.response.functionRecovered,s.response.functionKnown)]].map(([k,v])=>`<tr><td>${e(T(k))}</td><td><bdi dir="ltr">${e(v)}</bdi></td></tr>`).join('')}</tbody></table><h3>${e(T('drugClass'))}</h3><table class="data-table"><tbody>${Object.entries(s.byClass).filter(([,n])=>n).map(([k,n])=>`<tr><td>${e(T(k))}</td><td>${n} ${e(T('days'))}</td></tr>`).join('')||`<tr><td>${e(T('empty'))}</td></tr>`}</tbody></table><div class="notice"><strong>${e(T('previous'))}</strong><p class="numeric">${p.from} → ${p.to}</p><p>${e(T('headacheDays'))}: ${p.eligibleDays===0?'—':p.headacheDays} · ${e(T('statusDays'))}: <bdi dir="ltr">${ratio(p.statusDays,p.eligibleDays)}</bdi> · ${e(T('acuteCoverage'))}: <bdi dir="ltr">${ratio(p.acuteStatusDays,p.eligibleDays)}</bdi></p></div></section></div><p class="muted">${e(T('inferred'))}: <bdi>${e(s.episodeInferredDays.join(', ')||'—')}</bdi><br>${e(T('conflicts'))}: <bdi>${e([...new Set([...s.conflicts,...s.medConflicts])].join(', ')||'—')}</bdi></p><h3>${e(T('adverse'))}</h3>${(s.adverseEffects||[]).map(x=>`<p class="muted"><bdi>${e(x.name)} · ${e(x.at)} · ${e(x.text)}</bdi></p>`).join('')||`<p class="muted">${e(T('empty'))}</p>`}<h3>${e(T('preventiveTimeline'))}</h3>${s.preventives.map(x=>`<p class="muted"><bdi>${e(x.start)} → ${e(x.end||'…')} · ${e(x.name)} · ${e(x.regimen)} · ${e(x.reason)} · ${e(x.adverse)}</bdi></p>`).join('')||`<p class="muted">${e(T('empty'))}</p>`}<div class="notice"><strong>${e(T('questions'))}</strong><p>${e(T('questionsText'))}</p></div><p class="muted">${e(T('reportCaution'))}</p><p class="muted">${e(T('translationNotice'))} ${e(T('notePreserved'))}</p></details>${renderCareReport(r,{lang:L,t:T})}</article>`;}
