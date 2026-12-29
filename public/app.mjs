import {icon,lake,welcome,diaryCalendar} from './interface.mjs';
import {assessmentEntry, openAssessment} from './assessment05-ui.mjs';
import {createAssessmentStore, invalidateAssessmentTabs} from './assessment05-store.mjs';
import {guideWords} from './diary-guide.mjs';
import {accessText} from './care-access-i18n.mjs';
import {renderAccess,renderAccessStatus,renderLoginChoices} from './care-access-ui.mjs';
import {renderReminders,reminderFormData,reminderText} from './reminder-ui.mjs';
import {APP_VERSION} from './release.mjs';
import {reportLanguage,reportPeriod} from './report-options.mjs';
import {bindTrace} from './visit-trace.mjs';
import {metrics,reportHTML} from './report-view.mjs';
import {copy as scaleCopy} from './daily-scale.mjs';
import {assessmentText,renderAssessment,renderDailyPeak,renderDayAssessment,checkAssessment,updateAssessment} from './episode-assessment.mjs';
import {createDiaryWorkspace,diaryText,checkPainQuality} from './diary-ui.mjs';
const diaryWorkspace=createDiaryWorkspace();
import {workspaceText} from './workspace-i18n.mjs';
import {renderCare} from './care-ui.mjs';
import {careReportText} from './care-report-ui.mjs';
import {languages,translate,direction,normalizeLanguage} from './i18n.mjs';
import {CODES,summarize,dateAt,addDays,previousPeriod} from './domain.mjs';
import {localVault} from './offline.mjs';
import {createOfflineQueue} from './offline-queue.mjs';
import {requestJSON} from './network.mjs';
import {createVoiceWorkspace,voiceText} from './voice-ui.mjs';
const voiceWorkspace=createVoiceWorkspace();
import {qrcodegen} from './vendor/qrcodegen.js';
const entryLanguage=new URLSearchParams(location.search).get('lang');
let lang=normalizeLanguage(Object.hasOwn(languages,entryLanguage)?entryLanguage:localStorage.getItem('hd-language')||'zh'),state=null,page='patient',pending=[],lastReport=null,editing=null,mail=null,receipts=[],offline=false;
let grants=null,doctorLookup=null;
async function updateClinicianAccess(change){
 grants=await api('/api/care/access',change);
 // Opaque event only. No account, grant or patient details in web storage.
 try{localStorage.setItem('hd-care-access-notice',crypto.randomUUID());}catch{}
}
let activeTask='',settingsGroup='',care=null,careTab='plans',careDraft=null,careDirty=false,recordDirty=false,timelineLimit=20;
let reportOverride=null,periodChoice='custom',reminders=null,reminderDirty=false,reminderSeen=new Set();
let range={from:'2026-09-01',to:'2026-09-28'},draftTimer;
const offlineQueue=createOfflineQueue({storage:localVault});
let authNeeded=false,reauthOpen=false,storageProtected=null,syncFailure='',nextSyncAt=0,syncDelay=30000,syncPromise=null;
function adoptJournal(expectedUserId){
 const cached=offlineQueue.view();
 // A different tab can replace the encrypted account while a background request is in flight.
 if(expectedUserId&&cached?.user.id!==expectedUserId)return false;
 pending=offlineQueue.snapshot().pending;
 if(cached)state=cached;
 return true;
}
async function storageStatus(){try{storageProtected=await navigator.storage?.persisted?.()??null;}catch{storageProtected=null;}}
function connectionText(){return t(authNeeded?'queueAuth':offline?'offlineMode':syncFailure?'offlineCachedView':pending.length?'pending':'synced')+(pending.length?' · '+pending.length:'');}
function canRedraw(){return !diaryWorkspace.dirty()&&!recordDirty&&!voiceWorkspace.hasUnsaved()&&!reminderDirty&&!careDirty&&!reauthOpen;}
function updateConnectionStatus(){
 const line=document.querySelector('.statusline');if(line){line.textContent=connectionText();line.dataset.alert=String(!!(authNeeded||offline||syncFailure||pending.length));}
 const journal=document.querySelector('#pending-journal');if(journal)journal.outerHTML=pendingHTML();
 for(const b of document.querySelectorAll('[data-action=sync]'))b.hidden=!pending.length;
 const tools=document.querySelector('.topbar .right');
 const reauth=tools?.querySelector('[data-action=reauth]');
 if(authNeeded&&!reauth)tools?.insertAdjacentHTML('afterbegin',button('reauth','reauth','smallbutton'));
 if(!authNeeded)reauth?.remove();
}
const app=document.querySelector('#app');
bindTrace(app,()=>lastReport);
const t=k=>{const extra=accessText(lang,k)??reminderText(lang,k)??assessmentText(lang,k)??diaryText(lang,k)??workspaceText(lang,k);if(extra!==undefined)return extra;const value=translate(lang,k);return value===k?(voiceText(lang,k)??value):value;},e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone, today=()=>dateAt(Date.now(),state?.vault.timezone||zone);
const displayTime=s=>s?new Date(s).toLocaleString(lang==='zh'?'zh-CN':lang):'—';
const localTime=s=>{const d=new Date(s||Date.now());return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
const iso=s=>s?new Date(s).toISOString():null;
function toast(text){const x=document.querySelector('#toast');x.textContent=text;x.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>x.classList.remove('show'),6500);}
async function api(url,data){return requestJSON(url,{method:data===undefined?'GET':'POST',headers:data===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':state?.csrf||''},body:data===undefined?undefined:JSON.stringify(data)},/^\/api\/voice\/(transcribe|extract)$/.test(url)?120000:12000);}
async function refresh(){const remote=await api('/api/state');if(remote.user.role==='clinician')state=remote;else{await offlineQueue.acceptState(remote);adoptJournal();}offline=false;authNeeded=false;loadSecondary();}
let secondaryGeneration=0;
function loadSecondary(){const generation=++secondaryGeneration,userId=state.user.id;care=null;reminders=null;grants=null;
 api('/api/care/access').then(value=>{if(generation!==secondaryGeneration||state?.user.id!==userId)return;grants=value;updateAccessUI();}).catch(()=>{if(generation!==secondaryGeneration||state?.user.id!==userId)return;grants=null;updateAccessUI();});
 api('/api/care').then(value=>{if(generation!==secondaryGeneration||state?.user.id!==userId)return;care=value;if(page==='advice'&&!careDirty){const column=app.querySelector('.care-column');if(column)column.innerHTML=renderCare({care,state,tab:careTab,draft:careDraft,reportId:lastReport?.id,lang,t});}}).catch(()=>{});
 if(state.user.role!=='clinician')api('/api/reminders').then(value=>{if(generation!==secondaryGeneration||state?.user.id!==userId)return;reminders=value;reminderSeen=new Set(value.history.map(x=>x.id));if(page==='settings'&&!reminderDirty){const group=app.querySelector('[data-setting=reminders]');if(group&&(!group.querySelector('#reminders-form')||group.querySelector('.reminder-fields:disabled'))){const summary=group.querySelector('summary');group.replaceChildren(summary);group.insertAdjacentHTML('beforeend',renderReminders(reminders,{t,lang,languages,offline}));}}}).catch(()=>{});
}
function pendingHTML(){if(!pending.length)return '';return `<details id="pending-journal" class="notice warning" open><summary>${e(t('offlineJournalTitle'))} · ${pending.length}</summary><p>${e(t('offlineJournalHint'))}</p><ul>${pending.map(item=>`<li><bdi>${e(item.date||item.record?.date||item.record?.at?.slice(0,10)||item.record?.start?.slice(0,10)||item.queuedAt?.slice(0,10)||'—')}</bdi> · ${e(t(item.status==='conflict'?'queueConflict':item.status==='auth'?'queueAuth':item.status==='error'?'queueError':'pending'))}${item.error&&t(item.error)!==item.error&&!['login_required'].includes(item.error)?` <small>${e(t(item.error))}</small>`:''}</li>`).join('')}</ul><div class="actions">${button('sync','sync','smallbutton')}${button('draft-export','draftExport','smallbutton')}${authNeeded?button('reauth','reauth','smallbutton'):''}</div></details>`;}
function reauthHTML(){return reauthOpen?`<section class="card"><h2>${e(t('reauth'))}</h2><p>${e(t('reauthHint'))}</p><form id="reauth-form">${field('email','email',state.user.email,'required readonly autocomplete="email"')}${field('password','password','','required minlength="10" maxlength="128" autocomplete="current-password"')}<div class="actions"><button type="submit" class="primary">${e(t('reauth'))}</button>${button('continue-offline','continueOffline')}</div></form></section>`:'';}
function languageSelect(value=lang,id='language-switch'){return `<select id="${id}" aria-label="${e(t(id.includes('report')?'reportLanguage':'language'))}">${Object.entries(languages).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('')}</select>`;}
function reportPreferenceSelect(v){const value=v.reportLanguageMode==='fixed'?v.reportLanguage:'interface';return `<select id="preference-report-language" aria-label="${e(t('reportLanguage'))}"><option value="interface" ${value==='interface'?'selected':''}>${e(t('followInterface'))}</option>${Object.entries(languages).map(([k,name])=>`<option value="${k}" ${k===value?'selected':''}>${name}</option>`).join('')}</select>`;}

const button=(action,key,cls='',attrs='')=>`<button type="button" data-action="${action}" class="${cls}" ${attrs}>${['theme','logout'].includes(action)?icon(action):''}${e(t(key))}</button>`;
function field(key,type='text',value='',opts=''){return `<label class="field">${e(t(key))}<input name="${key}" type="${type}" value="${e(value)}" ${opts}></label>`;}
function select(key,options,value='unknown',label=t(key)){return `<label class="field">${e(label)}<select name="${key}">${options.map(v=>`<option value="${v}" ${v===value?'selected':''}>${e(t(key==='frequency'?'frequency_'+v:key==='unit'&&['tablet','spray','other'].includes(v)?'unit_'+v:v))}</option>`).join('')}</select></label>`;}
function check(key,value=false){return `<label class="check"><input type="checkbox" name="${key}" ${value?'checked':''}>${e(t(key))}</label>`;}
function chips(key,options,values=[]){return `<fieldset class="full" ${key==='quality'?'data-quality-group':''}><legend>${e(t(key))}${key==='quality'?` <span class="quality-required">${e(t('qualityRequired'))}</span>`:''}</legend><div class="chips">${options.map(v=>`<label class="chip"><input type="checkbox" name="${key}" value="${v}" ${values.includes(v)?'checked':''}>${e(t(v))}</label>`).join('')}</div>${key==='quality'?'<p data-quality-error class="field-error" role="alert" hidden></p>':''}</fieldset>`;}
function notes(value=''){return `<label class="field full">${e(t('notes'))}<textarea dir="auto" name="notes" maxlength="2000">${e(value)}</textarea></label>`;}
function formEnd(){return `<div class="actions">${`<button class="primary" type="submit">${e(t('save'))}</button>`}${editing?button('cancel-edit','cancel'):button('clear-draft','clearDraft','smallbutton')}</div>`;}
function history(kind){const rows=[...state.vault[kind]].sort((a,b)=>String(b.date||b.start||b.at).localeCompare(String(a.date||a.start||a.at)));return `<div class="card"><h2>${e(t('history'))}</h2>${rows.length?rows.slice(0,30).map(r=>`<div class="row"><div><strong class="numeric">${e(kind==='days'?r.date:kind==='preventives'?r.start:displayTime(r.start||r.at))}</strong><small dir="auto">${e(kind==='days'?t(r.headache):kind==='episodes'?r.location.map(t).join(' · ')+' · '+(r.intensity??'—')+'/10':r.name+' · '+(r.dose??'')+' '+(r.unit?t(r.unit):r.regimen))}</small><small>${e(t('revision'))} ${r.revision}</small></div>${button('edit','edit','',`data-kind="${kind}" data-id="${e(r.id)}"`)}</div>`).join(''):`<p class="muted">${e(t('empty'))}</p>`}</div>`;}
function header(title,sub='quickNote'){return `<div class="section-head"><div><div class="eyebrow">HEADACHE DIARY / ${APP_VERSION}</div><h1>${e(t(title))}</h1>${sub?`<p class="muted">${e(t(sub))}</p>`:''}</div>${state.vault.synthetic?`<span class="badge warn">${e(t('synthetic'))}</span>`:''}</div>`;}
function daily(embedded=false){const r=editing?.kind==='days'?editing.record:state.vault.days.find(d=>d.date===today())||{date:today(),headache:'unknown',acute:'unknown'};return `${embedded?'':header('daily')}<section class="card">${editing?`<span class="badge">${e(t('revised'))}</span>`:''}<form id="daily-form" data-record-kind="days"><div class="form-grid">${field('date','date',r.date,'required')}<h3>${e(scaleCopy[lang].title)}</h3>${select('headache',['unknown','no','yes'],r.headache,scaleCopy[lang].q1)}${renderDailyPeak(r,scaleCopy[lang],t)}${renderDayAssessment(r,t,'impact',scaleCopy[lang].q3)}${select('acute',['unknown','no','yes'],r.acute,scaleCopy[lang].q4)}${select('migraine',['unknown','no','yes'],r.migraine)}</div><div class="daily-information"><div class="form-grid">${chips('exposures',CODES.triggers,r.exposures)}<div class="full">${check('exposuresComplete',r.exposuresComplete)}</div>${notes(r.notes)}</div><p class="muted">${e(t('noCause'))}</p></div><section class="preventive-assessment"><h3>${e(t('preventionRequired'))}</h3><p class="muted">${e(t('preventionRequiredHint'))}</p>${renderDayAssessment(r,t,'preventive')}</section>${formEnd()}</form></section>${embedded?'':history('days')}`;}
function episodes(embedded=false){const r=editing?.kind==='episodes'?editing.record:{};return `${embedded?'':header('episodes')}<section class="card"><p class="muted">${e(t('inputTimezone'))} <bdi>${e(zone)}</bdi></p><form id="episode-form" data-record-kind="episodes"><div class="form-grid">${field('start','datetime-local',localTime(r.start),'required')}${field('end','datetime-local',r.end?localTime(r.end):'')}${field('intensity','number',r.intensity??'','min="0" max="10" step="1"')}${select('endStatus',['ongoing','unknown'],r.endStatus||'ongoing')}${chips('location',CODES.location,r.location)}${chips('quality',CODES.quality,r.quality)}</div>${renderAssessment(r,t,CODES)}${formEnd()}</form></section>${embedded?'':history('episodes')}`;}
function medications(embedded=false){const r=editing?.kind==='medications'?editing.record:{},p=editing?.kind==='preventives'?editing.record:{};return `${embedded?'':header('medications')}<section class="card"><h2>${e(t('acuteTab'))}</h2><p class="muted">${e(t('inputTimezone'))} <bdi>${e(zone)}</bdi></p><form id="med-form" data-record-kind="medications"><div class="form-grid">${field('name','text',r.name,'required maxlength="120" list="known-medicines"')}<datalist id="known-medicines">${[...new Set(state.vault.medications.map(m=>m.name))].map(n=>`<option value="${e(n)}">`).join('')}</datalist>${field('at','datetime-local',localTime(r.at),'required')}${field('dose','number',r.dose,'min="0.001" max="99999" step="any" required')}${select('unit',['mg','mcg','mL','tablet','spray','other'],r.unit||'mg')}${select('drugClass',CODES.drugClass,r.drugClass||'other')}${field('beforePain','number',r.beforePain??'','min="0" max="10" step="1"')}</div><details><summary>${e(t('followup'))}</summary><div class="form-grid">${field('followupAt','datetime-local',r.followup?.at?localTime(r.followup.at):'')}${select('painFree',['unknown','yes','no'],r.followup?.painFree)}${select('functionRecovered',['unknown','yes','no'],r.followup?.functionRecovered)}${select('recurrence',['unknown','no','24h','48h'],r.recurrence)}<div class="full">${check('rescue',r.rescue)}</div>${field('responseNote','text',r.responseNote||'','maxlength="500"')}${field('adverse','text',r.adverse,'maxlength="500"')}${notes(r.notes)}</div></details>${formEnd()}</form></section><details class="card" ${editing?.kind==='preventives'?'open':''}><summary>${e(t('preventiveTab'))}</summary><form id="preventive-form" data-record-kind="preventives"><div class="form-grid">${field('name','text',p.name,'required maxlength="120"')}${field('regimen','text',p.regimen,'required maxlength="250"')}${field('startDate','date',p.start||today(),'required')}${field('endDate','date',p.end||'')}${field('reason','text',p.reason,'maxlength="300"')}${field('adverse','text',p.adverse,'maxlength="500"')}${notes(p.notes)}</div><br>${formEnd()}</form></details>${embedded?'':history('medications')+history('preventives')}`;}
function reports(){const doctor=state.user.role==='clinician',stale=lastReport&&(lastReport.sourceRevision!==state.vault.revision||(lastReport.careSummary&&care&&lastReport.careSummary.sourceRevision!==care.revision));return `${header('carePage','noAutomaticDiagnosis')}<section class="card report-controls"><form id="report-form"><div class="form-grid">${field('from','date',range.from,'required')}${field('to','date',range.to,'required')}<label class="field">${e(t('periodPicker'))}<select id="report-period">${[['custom','periodCustom'],['week','weekly'],['month','monthClear'],['range28','fourWeeksClear']].map(([value,label])=>`<option value="${value}" ${periodChoice===value?'selected':''}>${e(t(label))}</option>`).join('')}</select></label><label class="field">${e(t('reportLanguage'))}${languageSelect(reportOverride||reportLanguage(state.vault,lang),'report-language')}</label></div><br><div class="actions"><button class="primary" type="submit">${e(t('generate'))}</button></div><p class="muted report-period-help">${e(t('periodExplanation'))}</p></form>${lastReport?`<div class="actions report-tools">${button('print','print')}${button('download-report','downloadReport')}${doctor?'':button('queue-report','queue')}</div>${doctor?'':`<p class="muted">${e(careReportText(lang,'careSharingScope'))}</p>`}${stale?`<p class="notice warning" role="status">${e(careReportText(lang,'careReportStale'))}</p>`:''}`:''}</section><div class="clinical-layout"><section class="summary-column">${lastReport?reportHTML(lastReport):`<div class="card empty-state">${e(t('noReports'))}</div>`}</section></div>`;}
function advice(){return `${header('advicePage','onlineCareOnly')}<div id="care-connection">${renderAccessStatus(grants,t)}</div><section class="care-column">${renderCare({care,state,tab:careTab,draft:careDraft,reportId:lastReport?.id,lang,t})}</section>`;}
function updateAccessUI(){
 const status=app.querySelector('#care-connection');if(status)status.innerHTML=renderAccessStatus(grants,t);
 const panel=app.querySelector('#care-access');if(panel&&!careDirty)panel.innerHTML=renderAccess(grants,doctorLookup,t);
}

function settings(){const v=state.vault,locked=v.days.length||v.episodes.length||v.medications.length,c=v.consent;
const group=(key,title,body)=>`<details class="card setting-group" data-setting="${key}" ${settingsGroup===key?'open':''}><summary>${icon(key)}<span>${e(t(title))}</span></summary>${body}</details>`;
const save=`<div class="actions"><button type="submit" class="primary">${e(t('savePreferences'))}</button></div>`;
return `${header('settingsHome','settingsIntro')}
${group('preferences','preferencesGroup',`<p><bdi class="long">${e(state.user.email)}</bdi></p><form id="preferences-form"><div class="form-grid"><label class="field">${e(t('language'))}${languageSelect(lang,'preference-language')}</label><label class="field">${e(t('reportLanguage'))}${reportPreferenceSelect(v)}</label></div><br>${save}</form><br>${button('theme','theme')}`)}
${group('access','accessTitle',`<div id="care-access">${renderAccess(grants,doctorLookup,t)}</div>`)}
${group('reminders','reminderGroup',renderReminders(reminders,{t,lang,languages,offline}))}
${group('privacy','privacyGroup',`<div class="notice">${e(t('shareNotice'))}</div><h3>${e(t('clinic'))}</h3><span class="badge">${e(t(c?.active&&Date.parse(c.expires)>Date.now()?'active':'inactive'))}</span><form id="consent-form"><div class="form-grid">${select('scope',['summary','details'],c?.scope||'summary')}${select('frequency',['weekly','monthly'],c?.frequency||'weekly')}${field('expires','date',c?.expires?.slice(0,10)||addDays(today(),30),'required')}</div><p class="muted">${e(t('researchSeparate'))}</p><div class="actions"><button type="submit" class="primary">${e(t('grant'))}</button>${button('revoke','revoke','danger')}</div></form>`)}
${group('sync','syncGroup',`<p class="notice">${e(t('scheduleNotice'))}</p><div class="actions">${pending.length?button('sync','sync'):''}${button('schedule','schedule')}${button('process','process')}${button('receipts','receipt')}</div><div class="table-scroll"><table class="data-table"><thead><tr><th>${e(t('from'))} / ${e(t('to'))}</th><th>${e(t('revision'))}</th><th>${e(t('status'))}</th><th>${e(t('attempts'))}</th><th>${e(t('packet'))}</th></tr></thead><tbody>${[...v.jobs].reverse().map(j=>`<tr><td class="numeric">${j.from} → ${j.to}</td><td>${j.revision}</td><td>${e(t(j.status))}</td><td>${j.attempts}</td><td>${j.packet?`<a class="button smallbutton" href="/api/packet?id=${e(j.id)}" download>${e(t('packet'))}</a>`:'—'}</td></tr>`).join('')||`<tr><td colspan="5">${e(t('empty'))}</td></tr>`}</tbody></table></div>${receipts.map(r=>`<div class="row"><bdi class="long">${e(r.transfer_id)}</bdi><span>r${r.revision}<small>${e(displayTime(r.received_at))}</small></span></div>`).join('')}`)}
${group('data','dataGroup',`<p role="status">${e(t(storageProtected===true?'storageProtected':storageProtected===false?'storageBestEffort':'storageUnavailable'))}</p><div class="actions">${button('protect-storage','storageProtection')}<a class="button" href="/api/export" download>${e(t('export'))}</a><a class="button" href="/api/export?format=fhir" download>${e(t('fhir'))}</a>${button('draft-export','draftExport')}${button('clear-pending','clearPending')}${button('open-task','audioManage','', 'data-task="voice"')}</div><p class="notice">${e(t('exportNotice'))}</p><p class="muted">${e(t('backupNote'))}</p>`)}
${group('advanced','advancedGroup',`<p>Headache Diary Lab · ${APP_VERSION}</p><p class="notice">${e(t('clockNote'))}</p><form id="observation-form"><div class="form-grid">${field('timezone','text',v.timezone,locked?'disabled':'required')}${field('enrolled','date',v.enrolled,locked?'disabled':'required')}</div><br>${locked?`<p class="muted">${e(t('timezone_locked'))} · ${e(t('enrollment_locked'))}</p>`:save}</form><p class="muted">${e(t('translationNotice'))}</p><details><summary>${e(t('qrTitle'))}</summary><p class="muted">${e(t('qrNotice'))}</p><form id="qr-form">${field('qrUrl','url','','placeholder="https://…" required')}<br><button type="submit">${e(t('qrGenerate'))}</button></form><div id="qr-output"></div></details>`)}
<details class="card setting-group" data-setting="research" ${settingsGroup==='research'?'open':''}><summary>${icon("research")}<span>${e(guideWords(lang).research)}</span></summary><p>${e(guideWords(lang).researchInfo)}</p></details>
${group('experiment','experimentGroup',`<details ${mail?'open':''}><summary>${e(t('mailbox'))}</summary><p class="muted">${e(t('localNotice'))}</p>${button('mailbox','view')}${mail?`<div class="mailbox">${state.user.verified?`<p>${e(t('verified'))}</p>`:`<div class="code">${e(mail.verification)}</div><form id="verify-form">${field('code','text','','required')}<br><div class="actions"><button type="submit">${e(t('verify'))}</button>${button('resend','resend')}</div></form>`}${mail.notifications.slice(-8).map(n=>`<p>${e(t(n.kind))} · ${e(displayTime(n.at))}</p>`).join('')}</div>`:''}</details><details><summary>${e(t('fault'))}</summary><div class="actions">${button('fault-offline','offline')}${button('fault-ack','lost_ack')}</div></details>`)}`;}
function auth(){return `<div class="auth"><section class="auth-intro"><div class="brand"><img src="/icon.svg" alt=""><div><strong>${e(t('app'))}</strong><small>HEADACHE DIARY LAB</small></div></div><h1>${lang==='zh'?e(t('tagline')).replace('，','，<br>'):e(t('tagline'))}</h1><p class="subtitle">${e(t('subtitle'))}</p>${lake()}<p class="muted">${e(t('monitorNotice'))}</p><span class="badge">${e(t('lab'))}</span></section><section class="auth-card"><div class="actions">${languageSelect()}${button('theme','theme','smallbutton')}</div>${renderLoginChoices('patient',lang,t)}<h2>${e(t('patientLogin'))}</h2><p>${e(t('patientLoginHint'))}</p>${pending.length?`<div class="notice warning">${e(t('signoutPending'))}${button('draft-export','draftExport')}${button('clear-pending','clearPending')}</div>`:''}<p class="muted">${e(t('emailHint'))}</p><form id="auth-form">${field('email','email','','required autocomplete="email" maxlength="254"')}${field('password','password','','required minlength="10" maxlength="128" autocomplete="current-password"')}<div class="actions"><button type="submit" name="auth" class="primary" value="login">${e(t('login'))}</button><button type="submit" name="auth" value="register">${e(t('register'))}</button></div></form><div class="demo-entry"><button class="demo" data-action="demo">${e(t('demo'))} →</button></div><p class="footer-note">${e(t('localNotice'))}<br>${e(t('healthDataWarning'))}</p></section></div>`;}
function patient(){
 const v=state.vault,day=v.days.find(d=>d.date===today()),s=summarize(v,range.from,range.to),ongoing=v.episodes.filter(x=>!x.end&&x.endStatus==='ongoing');
 const events=[...v.days.map(r=>({kind:'days',r,at:r.date+'T23:59:59'})),...v.episodes.map(r=>({kind:'episodes',r,at:r.start})),...v.medications.map(r=>({kind:'medications',r,at:r.at})),...v.preventives.map(r=>({kind:'preventives',r,at:r.start}))].sort((a,b)=>b.at.localeCompare(a.at));
 const attention=care&&(care.plans.some(p=>p.status==='confirmed'&&!care.plans.some(n=>n.previousId===p.id&&n.status==='confirmed')&&!care.feedback.some(f=>f.planId===p.id))||care.followups.some(f=>['scheduled','postponed','unreachable'].includes(f.status)));
 return `${welcome({lang,day:today(),title:e(t('patient')),badge:state.vault.synthetic?`<span class="badge warn">${e(t('synthetic'))}</span>`:'',canEnter:!activeTask||activeTask==='voice'})}
 <details class="card patient-overview" open>
  <summary><span>${icon('calendar')}${e(t('overview'))}</span><bdi dir="ltr">${range.from} → ${range.to}</bdi></summary>
  <div class="overview-body">${metrics(s,lang,false,icon)}
    <div class="period-days">${diaryCalendar(s.calendar,lang)}</div>
  </div>
  <div class="overview-links"><p class="muted">${e(t('unknownDays'))} · ${s.unknownDays}　${e(t('conflicts'))} · ${s.conflicts.length}</p>
  <button type="button" data-action="goto-report">${e(t('carePage'))}${icon('arrow')}</button></div>
 </details>
 ${assessmentEntry(lang)}
 ${activeTask&&activeTask!=='voice'?`<p class="notice">${e(t('legacy'))} ${button('close-entry','closeEntry')}</p>`:'<div id="diary-root"></div>'}
 ${attention?`<div class="notice care-alert">${e(t('careNotice'))}${button('goto-advice','advicePage','smallbutton')}</div>`:''}

 ${activeTask&&activeTask!=='voice'?`<section class="entry-panel"><div class="row"><h2>${e(t(activeTask==='voice'?'sayIt':activeTask))}</h2>${button('close-entry','closeEntry','smallbutton')}</div>${({daily:()=>daily(true),episodes:()=>episodes(true),medications:()=>medications(true),voice:()=>'<div id="voice-root"></div>'}[activeTask])()}</section>`:''}
 ${ongoing.length?`<section class="card ongoing-card"><h2>${e(t('ongoingNow'))}</h2>${ongoing.map(r=>`<div class="row"><div><strong>${e(displayTime(r.start))}</strong><small>${e(r.location.map(t).join(' · '))} · ${r.intensity??'—'}/10</small></div>${button('edit','continueEntry','',`data-kind="episodes" data-id="${e(r.id)}"`)}</div>`).join('')}</section>`:''}

 <details class="card"><summary>${e(t('diaryTimeline'))}</summary>${events.length?events.slice(0,timelineLimit).map(({kind,r})=>`<div class="row timeline-row"><span class="timeline-dot" aria-hidden="true"></span><div class="timeline-copy"><span class="badge">${e(t(kind==='days'?'daily':kind==='preventives'?'preventiveTab':kind))}</span><strong class="numeric">${e(kind==='days'?r.date:kind==='preventives'?r.start:displayTime(r.start||r.at))}</strong><small dir="auto">${e(kind==='days'?t(r.headache):kind==='episodes'?r.location.map(t).join(' · ')+' · '+(r.intensity??'—')+'/10':r.name+' · '+(r.dose??'')+' '+(r.unit??r.regimen))}</small></div>${button('edit','edit','smallbutton',`data-kind="${kind}" data-id="${e(r.id)}"`)}</div>`).join(''):`<p class="empty-state">${e(t('empty'))}</p>`}${events.length>timelineLimit?button('timeline-more','view'):''}</details>`;
}
async function flushRecordDraft(){clearTimeout(draftTimer);const f=app.querySelector('form[data-record-kind]');if(!f||editing||!recordDirty)return;const d={};for(const [k,v] of new FormData(f))(d[k]??=[]).push(v);await localVault.put('draft-'+f.id,d);recordDirty=false;}
async function canNavigate(){if(!voiceWorkspace.canLeave()||!await diaryWorkspace.flush())return false;if((reminderDirty||careDirty||editing&&recordDirty)&&!confirm(t('unsavedWorkspace')))return false;reminderDirty=false;await flushRecordDraft();careDirty=false;recordDirty=false;return true;}
// Wait until the diary has room for the entire microphone and review row.
const diaryVisibility=typeof IntersectionObserver==='function'?
  new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('waiting-for-form',!entry.isIntersecting);
  },{rootMargin:'0px 0px -178px 0px'}):null;
function render(){diaryVisibility?.disconnect();document.documentElement.lang=lang;document.documentElement.dir=direction(lang);document.title=t('app')+' · Lab';if(!state){app.innerHTML=auth();return;}
if(page==='overview')page='patient';if(['daily','episodes','medications','voice'].includes(page)){activeTask=page;page='patient';}if(page==='sharing'){page='settings';settingsGroup='privacy';}if(state.user.role==='clinician')page='report';
const pages=state.user.role==='clinician'?['report']:['patient','advice','report','settings'];
const pageLabel=p=>p==='report'?'carePage':p==='settings'?'settingsHome':p==='advice'?'advicePage':p;
app.innerHTML=`<div class="shell"><aside class="sidebar"><div class="brand"><img src="/icon.svg" alt=""><div><strong>${e(t('app'))}</strong><small>HEADACHE DIARY LAB</small></div></div><nav class="nav" aria-label="${e(t('app'))}">${pages.map(p=>`<button data-page="${p}" class="${page===p?'active':''}" ${page===p?'aria-current="page"':''}>${icon(p)}<span>${e(t(pageLabel(p)))}</span></button>`).join('')}</nav><div class="side-bottom"><span class="badge">${e(t('lab'))}</span><p class="privacy">${icon('privacy')}${e(t('privacy'))}<br>${e(t(state.integrations?.externalAI?'externalModelScope':'limitedScope'))}</p></div></aside><div class="workspace"><header class="topbar"><div class="connection"><div role="status" class="statusline" data-alert="${!!(authNeeded||offline||syncFailure||pending.length)}">${e(connectionText())}</div>${state.user.role!=='clinician'?`<div class="sharing-status">${button('open-setting',state.vault.consent?.active&&Date.parse(state.vault.consent.expires)>Date.now()?'sharedWith':'noSharing','smallbutton','data-setting="privacy"')}${state.vault.consent?.active&&Date.parse(state.vault.consent.expires)>Date.now()?e(t('clinic')):''}${state.vault.jobs.some(j=>['retry','needs_attention'].includes(j.status))?button('open-setting','shareIssue','smallbutton','data-setting="sync"'):''}</div>`:''}</div><div class="right">${pending.length?button('sync','sync','smallbutton'):''}${authNeeded?button('reauth','reauth','smallbutton'):''}${languageSelect()}${button('theme','theme','smallbutton')}${button('logout','logout','smallbutton')}</div></header><main>${!offlineQueue.canWrite()?`<p class="notice warning">${e(t('storageLockUnavailable'))}</p>`:''}${syncFailure?`<p class="notice warning">${e(t(syncFailure))}</p>`:''}${reauthHTML()}${pendingHTML()}${({patient,advice,report:reports,settings}[page])()}<footer>${e(t('lab'))} · ${e(t('translationStatus'))}<br>${e(t('healthDataWarning'))}</footer></main></div></div>`;
const diaryRoot=app.querySelector('#diary-root');
if(diaryRoot&&diaryVisibility){
  diaryRoot.classList.add('waiting-for-form');
  diaryVisibility.observe(diaryRoot);
}
restoreDraft();if(page==='patient'&&(!activeTask||activeTask==='voice'))diaryWorkspace.mount(document.querySelector('#diary-root'),{lang,t,state:()=>state,pending:()=>pending.length>0,download,canVoiceLeave:()=>voiceWorkspace.canLeave(),mountVoice:(host,onFillAll,onActivity)=>voiceWorkspace.mount(host,{lang,userId:state.user.id,api,csrf:()=>state.csrf,translate:t,onFillAll,onActivity}),save:saveDiaryBatch,onSaved:()=>{lastReport=null;render();}}).catch(err=>toast((t(err.message)===err.message?t('error'):t(err.message))));}
async function restoreDraft(){for(const f of app.querySelectorAll('form[data-record-kind]')){for(const name of ['sourceVoiceId','sourceVoiceRevision']){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=editing?.kind===f.dataset.recordKind?editing.record[name]||'':'';f.append(input);}if(editing)continue;const d=await localVault.get('draft-'+f.id);if(!d||!f.isConnected)continue;for(const el of f.elements){if(!el.name)continue;if(el.type==='checkbox')el.checked=(d[el.name]||[]).includes(el.value);else if(d[el.name])el.value=d[el.name][0];}if(d.sourceVoiceId){const notice=document.createElement('p');notice.className='notice';notice.textContent=t('voiceSource');f.prepend(notice);for(const detail of f.querySelectorAll('details')){if([...detail.querySelectorAll('[name]')].some(el=>d[el.name]?.some(value=>value!=='')))detail.open=true;}}}}
async function saveRecord(kind,record){await queueEntry('record',{kind,record,operationId:crypto.randomUUID()});editing=null;recordDirty=false;activeTask='';lastReport=null;}

async function fillFromVoice(kind,fields,note){
  const formId={days:'daily-form',episodes:'episode-form',medications:'med-form'}[kind];
  const old=await localVault.get('draft-'+formId);if(old&&!confirm(t('fillConfirm')))return;
  const d={};for(const [k,v] of Object.entries(fields))d[k]=Array.isArray(v)?v.map(String):[String(v)];
  Object.assign(d,{notes:[note.text.slice(0,2000)],sourceVoiceId:[note.id],sourceVoiceRevision:[String(note.revision)]});
  if(kind==='days')d.date=[''];
  if(kind==='episodes')Object.assign(d,{start:[''],end:[''],endStatus:['unknown'],precision:['estimated']});
  if(kind==='medications'){d.at=[''];if(!d.dose)d.dose=[''];}
  await localVault.put('draft-'+formId,d);editing=null;page=kind==='days'?'daily':kind;render();toast(t('filledVoice'));window.scrollTo(0,0);
}

function baseRecord(kind){return editing?.kind===kind?{...editing.record}:{id:crypto.randomUUID(),revision:0};}
function download(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
async function queueEntry(type,data){
 try{await offlineQueue.enqueue(type,data,state.user.id);}catch(err){if(t(err.message)===err.message)throw new Error('offlineSaveFailed');throw err;}
 adoptJournal();lastReport=null;
 if(!offline&&!authNeeded&&navigator.onLine!==false)await sync({renderPage:false,quiet:true});
 const queued=pending.some(item=>item.operationId===data.operationId);toast(t(queued?'offlineSaved':'savedAll'));return {queued};
}
async function saveDiaryBatch(data){return queueEntry('diary-batch',data);}
async function sync(options={}){if(syncPromise){const result=await syncPromise;if(options.renderPage!==false&&canRedraw())render();else updateConnectionStatus();return result;}syncPromise=performSync(options);try{return await syncPromise;}finally{syncPromise=null;}}
async function performSync({renderPage=true,quiet=false}={}){
 const owner=state.user.id,wasOffline=offline,hadPending=pending.length>0;
 let result=await offlineQueue.sync({readState:async()=>{
   const remote=await api('/api/state');
   if(state?.user.id!==owner||remote.user.id!==owner||pending.some(item=>item.userId!==owner)){
     throw Object.assign(new Error('reauthSameAccount'),{status:401});
   }
   state=remote;
   return remote;
 },send:api});
 if(state?.user.id!==owner)return result;
 if(!adoptJournal(owner))result={status:'auth',error:'reauthSameAccount'};
 offline=result.status==='network';
 authNeeded=result.status==='auth';
 syncDelay=offline?Math.min(120000,syncDelay*2):30000;
 nextSyncAt=Date.now()+syncDelay;
 syncFailure=result.status==='error'?(result.error==='offlineSaveFailed'?'offlineSaveFailed':'queueError'):'';
 if(hadPending)lastReport=null;
 if(wasOffline&&result.status==='synced')loadSecondary();
 if(renderPage&&canRedraw())render();else updateConnectionStatus();
 if(!quiet)toast(t(result.status==='synced'?'saved':result.status==='auth'?'queueAuth':result.status==='conflict'?'queueConflict':result.status==='network'?'offlineSaved':'queueError'));
 return result;
}
function period(kind){const next=reportPeriod(kind,Date.now(),state.vault.timezone);periodChoice=kind;if(next)range=next;lastReport=null;render();}
app.addEventListener('change',async event=>{
if(event.target.closest('#reminders-form')&&event.target.name==='language')event.target.form.elements.message.placeholder=reminderText(event.target.value,'defaultMessage');
 if(event.target.id==='report-language'){reportOverride=event.target.value;return;}
 if(event.target.id==='report-period'){const next=event.target.value;if(!await canNavigate()){event.target.value=periodChoice;return;}reportOverride=document.querySelector('#report-language').value===reportLanguage(state.vault,lang)?reportOverride:document.querySelector('#report-language').value;range={from:document.querySelector('#report-form [name=from]').value,to:document.querySelector('#report-form [name=to]').value};period(next);return;}
 if(event.target.closest('#report-form')&&['from','to'].includes(event.target.name)){periodChoice='custom';document.querySelector('#report-period').value='custom';return;}
if(event.target.id==='language-switch'){if(!await canNavigate()){event.target.value=lang;return;}lang=event.target.value;document.querySelector('#toast')?.classList.remove('show');localStorage.setItem('hd-language',lang);render();}});
app.addEventListener('input',event=>{if(event.target.closest('#doctor-lookup,#doctor-grant,#care-form,#patient-plan-form,.feedback-form'))careDirty=true;const f=event.target.closest('form[data-record-kind]');if(!f)return;updateAssessment(event.target,t);if(event.target.name==='quality')checkPainQuality(f,t('invalid_episode_quality'),false);recordDirty=true;if(editing)return;clearTimeout(draftTimer);const d={};for(const [k,v] of new FormData(f)){(d[k]??=[]).push(v);}draftTimer=setTimeout(()=>localVault.put('draft-'+f.id,d),250);});
// Browsers may leave a newly focused control underneath the sticky action row.
app.addEventListener('focusin',event=>{
  const control=event.target;
  if(!control.matches('#unified-day :is(input,textarea,select,button,summary)'))return;
  requestAnimationFrame(()=>{
    if(document.activeElement!==control||!control.isConnected)return;
    const bar=control.closest('form')?.querySelector('.diary-savebar');
    if(!bar||getComputedStyle(bar).position!=='sticky')return;
    const visible=control.closest('.status-choices label')||control;
    const rect=visible.getBoundingClientRect(),limit=bar.getBoundingClientRect().top;
    if(rect.bottom>limit-4&&rect.height<limit-8)visible.scrollIntoView({block:'center',behavior:'instant'});
  });
});
app.addEventListener('click',async event=>{const b=event.target.closest('button');if(!b)return;const p=b.dataset.page,a=b.dataset.action;if(!p&&!a)return;try{
  if(p){if(!await canNavigate())return;editing=null;careDraft=null;page=p;render();window.scrollTo(0,0);return;}
  if(a==='write-diary'){
    // A shortcut, not a reset: keep the current date, draft, validation and guide step.
    const target=app.querySelector('#unified-day') || app.querySelector('#diary-root');
    if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
    return;
  }
  if(a==='assessment05'){
    if(!state || state.user.role!=='patient')return;
    if(authNeeded){toast(t('queueAuth'));return;}
    if(!await canNavigate())return;
    const userId=state.user.id, saved=offlineQueue.snapshot().baseState;
    if(!saved||saved.user.id!==userId){toast(t('reauthSameAccount'));return;}
    const date=app.querySelector('#unified-diary-form [name=diaryDate]')?.value||today();
    const store=createAssessmentStore(userId,()=>state?.user.id===userId&&state.user.role==='patient');
    await openAssessment({lang,date,vault:saved.vault,store,temporary:saved.vault.synthetic});
    return;
  }
  if(a==='reminder-test'||a==='reminder-refresh'){
    if(reminderDirty&&!confirm(t('unsavedWorkspace')))return;
    reminders=await api(a==='reminder-test'?'/api/reminders/test':'/api/reminders',a==='reminder-test'?{}:undefined);reminderDirty=false;render();return;
  }
  if(a==='protect-storage'){try{if(navigator.storage?.persist)await navigator.storage.persist();await storageStatus();render();}catch{toast(t('storageUnavailable'));}return;}
  if(a==='reauth'){if(!await canNavigate())return;reauthOpen=true;render();document.querySelector('#reauth-form [name=password]')?.focus();return;}
  if(a==='continue-offline'){reauthOpen=false;render();return;}
  if(a==='theme'){document.body.classList.toggle('dark');localStorage.setItem('hd-theme',document.body.classList.contains('dark')?'dark':'light');return;}
  if(['open-task','close-entry','open-setting','switch-role','care-tab','care-edit','care-amend','care-cancel','care-refresh','care-evidence','queue-report','timeline-more','sync','clear-pending','edit','cancel-edit','logout','no-headache','week','month','range28','revoke','mailbox','resend','receipts','process','fault-offline','fault-ack','schedule'].includes(a)||a.startsWith('goto-')){if(!await canNavigate())return;}
  b.disabled=true;
  if(a==='legacy-task'){if(!await canNavigate())return;editing=null;activeTask=b.dataset.task;page='patient';render();return;}
  if(a==='open-task'){editing=null;activeTask='';page='patient';render();setTimeout(()=>diaryWorkspace.openVoice(),100);return;}
  if(a==='close-entry'){activeTask='';editing=null;render();return;}
  if(a==='open-setting'){settingsGroup=b.dataset.setting;page='settings';editing=null;render();const summary=app.querySelector('[data-setting="'+settingsGroup+'"]>summary');summary?.focus();summary?.scrollIntoView({block:'start'});return;}
  if(a==='timeline-more'){timelineLimit+=30;render();return;}
  if(a==='goto-advice'){if(!await canNavigate())return;page='advice';render();return;}
  if(a==='revoke-doctor'){await updateClinicianAccess({revoke:true,clinicianId:b.dataset.id});render();return;}
  if(a==='care-tab'){careTab=b.dataset.tab;careDraft=null;render();return;}
  if(a==='care-cancel'){careDraft=null;render();return;}
  if(a==='care-refresh'){await refresh();careDraft=null;render();return;}
  if(a==='care-edit'||a==='care-amend'){careTab=b.dataset.kind==='patientPlans'?'plans':b.dataset.kind;careDraft=structuredClone(care[b.dataset.kind].find(x=>x.id===b.dataset.id));if(a==='care-amend'){careDraft.previousId=careDraft.id;delete careDraft.id;careDraft.status='draft';careDraft.amendReason='';}render();return;}
  if(a==='care-evidence'){lastReport=care.assessments.find(x=>x.id===b.dataset.id).report;page='report';render();document.querySelector('#report-paper')?.scrollIntoView({block:'start'});return;}
  if(a==='demo'){reportOverride=null;periodChoice='custom';if(pending.length){toast(t('signoutPending'));return;}await offlineQueue.reset();invalidateAssessmentTabs();diaryWorkspace.reset();await api('/api/demo',{});await refresh();range={from:'2026-09-01',to:'2026-09-28'};page='overview';}
  else if(a==='logout'){reportOverride=null;if(!voiceWorkspace.canLeave())return;const vd=await localVault.get('voice-draft');if(voiceWorkspace.hasUnsaved()||vd&&(vd.audioData||vd.text!==(vd.note?.text||''))){toast(t('voicePending'));return;}if(pending.length){toast(t('signoutPending'));return;}await offlineQueue.assertResettable();await api('/api/logout',{});await offlineQueue.reset();invalidateAssessmentTabs();diaryWorkspace.reset();state=null;lastReport=null;mail=null;receipts=[];grants=null;doctorLookup=null;}
  else if(a.startsWith('goto-')){page=a.slice(5);editing=null;}
  else if(a==='no-headache'){const old=state.vault.days.find(d=>d.date===today());if(old?.headache==='yes'||state.vault.episodes.some(x=>dateAt(x.start,state.vault.timezone)<=today()&&dateAt(x.end||x.start,state.vault.timezone)>=today()||!x.end&&x.endStatus==='ongoing'&&dateAt(x.start,state.vault.timezone)<=today())){toast(t('headacheConflict'));return;}editing={kind:'days',record:{...(old||{id:'day-'+today(),revision:0,date:today(),acute:'unknown'}),headache:'no'}};activeTask='daily';page='patient';}
  else if(a==='edit'){const kind=b.dataset.kind;editing={kind,record:state.vault[kind].find(r=>r.id===b.dataset.id)};page=kind==='days'?'daily':kind==='preventives'?'medications':kind;}
  else if(a==='cancel-edit'){editing=null;}
  else if(a==='clear-draft'){clearTimeout(draftTimer);const f=b.closest('form');await localVault.remove('draft-'+f.id);recordDirty=false;render();return;}
  else if(['week','month','range28'].includes(a)){period(a);return;}
  else if(a==='print'){window.print();return;}
  else if(a==='download-report'){download('headache-report.json',lastReport);return;}
  else if(a==='queue-report'){if(pending.length){toast(t('offlinePendingReport'));return;}await api('/api/share',{from:lastReport.summary.from,to:lastReport.summary.to,language:lastReport.language});await refresh();page='sharing';toast(t('queued'));}
  else if(a==='revoke'){await api('/api/consent',{active:false});await refresh();}
  else if(a==='mailbox'){mail=await api('/api/mailbox');}
  else if(a==='resend'){await api('/api/resend-code',{});mail=await api('/api/mailbox');}
  else if(a==='receipts'){receipts=(await api('/api/receipts')).receipts;}
  else if(['process','fault-offline','fault-ack'].includes(a)){await api('/api/process',{fault:a==='fault-offline'?'offline':a==='fault-ack'?'lost_ack':null});await refresh();mail=null;receipts=(await api('/api/receipts')).receipts;}
  else if(a==='schedule'){await api('/api/schedule',{});await refresh();receipts=(await api('/api/receipts')).receipts;}
  else if(a==='sync'){await sync();return;}
  else if(a==='draft-export'){download('pending-entries.json',pending);return;}
  else if(a==='clear-pending'){if(!confirm(t('confirmClear')))return;await offlineQueue.clear(state?.user.id||offlineQueue.snapshot().baseState?.user.id);adoptJournal();}
  render();
}catch(err){toast(t(err.message)===err.message?t('error'):t(err.message));}finally{if(b.isConnected)b.disabled=false;}});
app.addEventListener('submit',async event=>{event.preventDefault();const f=event.target,fd=new FormData(f),get=k=>fd.get(k)||'',num=k=>get(k)===''?null:Number(get(k)),btn=event.submitter;try{if(reminderDirty&&!['reminders-form','qr-form'].includes(f.id)&&!await canNavigate())return;if(f.id==='report-form'&&careDirty&&!confirm(t('unsavedWorkspace')))return;if(f.id==='report-form'){careDirty=false;careDraft=null;}if(btn)btn.disabled=true;
  if(f.id==='auth-form'){reportOverride=null;periodChoice='custom';const action=btn?.value||'login';await offlineQueue.load();pending=offlineQueue.snapshot().pending;const previous=offlineQueue.snapshot().baseState;if(pending.length&&previous?.user.email!==get('email').trim().toLowerCase()){toast(t('signoutPending'));return;}if(previous?.user.email!==get('email').trim().toLowerCase())await offlineQueue.assertResettable();await api('/api/'+action,{email:get('email'),password:get('password')});if(previous?.user.email!==get('email').trim().toLowerCase()){await offlineQueue.reset();invalidateAssessmentTabs();}await refresh();range={from:addDays(today(),-28),to:addDays(today(),-1)};page=action==='register'?'sharing':'overview';mail=null;}
  else if(f.id==='reauth-form'){if(get('email').trim().toLowerCase()!==offlineQueue.snapshot().baseState?.user.email)throw new Error('reauthSameAccount');await api('/api/login',{email:get('email'),password:get('password')});await refresh();reauthOpen=false;await sync({renderPage:false,quiet:true});toast(t(pending.length?'pending':'saved'));}
  else if(f.dataset.recordKind){if(!checkAssessment(f,t))return;const kind=f.dataset.recordKind,r=baseRecord(kind);r.notes=get('notes');if(get('sourceVoiceId')){r.sourceVoiceId=get('sourceVoiceId');r.sourceVoiceRevision=Number(get('sourceVoiceRevision'));}
    if(kind==='days'){const old=state.vault.days.find(d=>d.date===get('date'));if(!editing&&old)Object.assign(r,{id:old.id,revision:old.revision});Object.assign(r,{date:get('date'),headache:get('headache'),acute:get('acute'),migraine:get('migraine'),exposures:fd.getAll('exposures'),exposuresComplete:fd.has('exposuresComplete'),preventiveTaken:get('preventiveTaken'),dailyImpact:get('dailyImpact'),dayPeak:get('headache')==='yes'&&get('dayPeak')?Number(get('dayPeak')):null});}
    if(kind==='episodes'&&!checkPainQuality(f,t('invalid_episode_quality')))return;
    if(kind==='episodes')Object.assign(r,{durationStatus:get('durationStatus'),frequencyStatus:get('frequencyStatus'),symptomsStatus:get('symptomsStatus'),triggersStatus:get('triggersStatus'),start:iso(get('start')),end:iso(get('end')),endStatus:get('endStatus'),reportedDurationMinutes:num('reportedDurationMinutes'),reportedFrequency:get('reportedFrequency'),intensity:num('intensity'),location:fd.getAll('location'),quality:fd.getAll('quality'),symptoms:fd.getAll('symptoms'),suspectedTriggers:fd.getAll('suspectedTriggers'),impact:get('impact'),precision:get('precision'),type:get('type'),originalTimezone:zone});
    if(kind==='medications')Object.assign(r,{at:iso(get('at')),name:get('name'),dose:num('dose'),unit:get('unit'),drugClass:get('drugClass'),beforePain:num('beforePain'),responseNote:get('responseNote'),followup:get('followupAt')?{at:iso(get('followupAt')),painFree:get('painFree'),functionRecovered:get('functionRecovered')}:null,rescue:fd.has('rescue'),recurrence:get('recurrence'),adverse:get('adverse'),originalTimezone:zone});
    if(kind==='preventives')Object.assign(r,{name:get('name'),regimen:get('regimen'),start:get('startDate'),end:get('endDate')||null,reason:get('reason'),adverse:get('adverse')});
    await saveRecord(kind,r);clearTimeout(draftTimer);await localVault.remove('draft-'+f.id);
  }
  else if(f.id==='doctor-lookup'){const code=get('code');doctorLookup={...await api('/api/care/lookup',{code}),code};careDirty=false;}
  else if(f.id==='doctor-grant'){await updateClinicianAccess({code:f.dataset.code,label:get('label'),days:Number(get('days')),consent:fd.has('consent')});doctorLookup=null;careDirty=false;toast(t('saved'));}
  else if(['care-form','patient-plan-form'].includes(f.id)||f.classList.contains('feedback-form')){
    const record=Object.fromEntries(fd),kind=f.dataset.careKind||'feedback';if(f.dataset.id)record.id=f.dataset.id;if(f.dataset.previous)record.previousId=f.dataset.previous;if(record.completedAt)record.completedAt=iso(record.completedAt);if(kind==='feedback'){record.planId=f.dataset.plan;record.planKind=f.dataset.planKind||'plans';}
    const result=await api('/api/care/save',{kind,record,revision:care.revision,operationId:crypto.randomUUID()});care=result.care;careDirty=false;careDraft=null;toast(t('saved'));
  }
  else if(f.id==='reminders-form'){reminders=await api('/api/reminders',{revision:reminders.revision,config:reminderFormData(f)});reminderDirty=false;state.vault.reminder={enabled:false,time:reminders.config.time};toast(t('saved'));}
  else if(['preferences-form','observation-form'].includes(f.id)){
    const v=state.vault,data={language:v.language,reportLanguage:v.reportLanguage,reportLanguageMode:v.reportLanguageMode||'interface',timezone:v.timezone,enrolled:v.enrolled,reminder:v.reminder};
    if(f.id==='preferences-form'){data.language=document.querySelector('#preference-language').value;const choice=document.querySelector('#preference-report-language').value;data.reportLanguageMode=choice==='interface'?'interface':'fixed';data.reportLanguage=choice==='interface'?data.language:choice;reportOverride=null;}

    if(f.id==='observation-form'){data.timezone=get('timezone');data.enrolled=get('enrolled');}
    await api('/api/settings',data);if(f.id==='preferences-form'){lang=data.language;localStorage.setItem('hd-language',lang);}await refresh();toast(t('saved'));
  }
  else if(f.id==='report-form'){if(pending.length){toast(t('offlinePendingReport'));return;}range={from:get('from'),to:get('to')};lastReport=await api('/api/report',{...range,language:document.querySelector('#report-language').value});await refresh();}
  else if(f.id==='consent-form'){await api('/api/consent',{active:true,scope:get('scope'),frequency:get('frequency'),expires:get('expires')});await refresh();}
  else if(f.id==='verify-form'){await api('/api/verify',{code:get('code').trim().toUpperCase()});await refresh();mail=await api('/api/mailbox');toast(t('verified'));}
  else if(f.id==='settings-form'){lang=document.querySelector('#preference-language').value;await api('/api/settings',{language:lang,reportLanguage:document.querySelector('#preference-report-language').value,timezone:get('timezone'),enrolled:get('enrolled'),reminder:{enabled:fd.has('reminder'),time:get('reminderTime')}});localStorage.setItem('hd-language',lang);await refresh();toast(t('saved'));}
  else if(f.id==='qr-form'){const url=new URL(get('qrUrl'));if(url.protocol!=='https:'||url.username||url.password||url.href.length>1024)throw new Error('invalid_url');const qr=qrcodegen.QrCode.encodeText(url.href,qrcodegen.QrCode.Ecc.MEDIUM);let path='';for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)if(qr.getModule(x,y))path+=`M${x+4},${y+4}h1v1h-1z `;document.querySelector('#qr-output').innerHTML=`<div class="qr"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qr.size+8} ${qr.size+8}" role="img" aria-label="QR"><rect width="100%" height="100%" fill="white"/><path d="${path}" fill="black"/></svg></div><p class="muted long numeric">${e(url.href)}</p>`;return;}
  render();
}catch(err){toast(t(err.message)===err.message?t('error'):t(err.message));}finally{if(btn?.isConnected)btn.disabled=false;}});
app.addEventListener('toggle',event=>{if(event.target.matches?.('.setting-group')&&event.target.open)settingsGroup=event.target.dataset.setting;},true);
window.addEventListener('beforeunload',event=>{if(reminderDirty||careDirty||recordDirty||diaryWorkspace.dirty()){event.preventDefault();event.returnValue='';}});
let printDetails=[];
window.addEventListener('beforeprint',()=>{printDetails=[...document.querySelectorAll('#report-paper details')].map(el=>({el,open:el.open}));for(const x of printDetails)x.el.open=true;});
window.addEventListener('afterprint',()=>{for(const x of printDetails)x.el.open=x.open;printDetails=[];});
window.addEventListener('offline',()=>{offline=true;updateConnectionStatus();});
function retryPending(force=false){
 // Recheck the service after a disconnect, even if the patient has not saved anything yet.
 if(!state||state.user.role==='clinician'||(!pending.length&&!offline)||authNeeded||syncPromise||navigator.onLine===false||document.hidden)return;
 if(pending.some(p=>['conflict','error'].includes(p.status))||(!force&&Date.now()<nextSyncAt))return;
 sync({renderPage:false,quiet:true}).catch(()=>{});
}
window.addEventListener('online',()=>retryPending(true));
window.addEventListener('focus',()=>retryPending());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)retryPending(offline);});
setInterval(()=>retryPending(),30000);
app.addEventListener('input',event=>{if(event.target.closest('#reminders-form'))reminderDirty=true;});
let reminderPolling=false;setInterval(async()=>{if(reminderPolling||!state||state.user.role==='clinician'||offline)return;reminderPolling=true;const userId=state.user.id;
 try{const result=await api('/api/reminders');if(state?.user.id!==userId)return;for(const row of result.history){if(!reminderSeen.has(row.id)&&!row.test&&row.channel==='inapp'&&row.status==='simulated')toast(t('rStatus_simulated')+' · '+row.message);}reminderSeen=new Set(result.history.map(row=>row.id));}
 catch{}finally{reminderPolling=false;}
},30000);
let reminded='';setInterval(()=>{if(!state?.vault.reminder.enabled||reminders?.revision)return;const now=new Date(),date=dateAt(now,zone),hm=localTime(now).slice(11,16);if(hm===state.vault.reminder.time&&reminded!==date){reminded=date;toast(t('reminderDue'));}},30000);
document.body.classList.toggle('dark',localStorage.getItem('hd-theme')==='dark');
await storageStatus();
try{await offlineQueue.load();adoptJournal();if(state){offline=true;range=state.vault.synthetic?{from:'2026-09-01',to:'2026-09-28'}:{from:addDays(today(),-28),to:addDays(today(),-1)};render();}await refresh();range=state.vault.synthetic?{from:'2026-09-01',to:'2026-09-28'}:{from:addDays(today(),-28),to:addDays(today(),-1)};if(pending.length)await sync({renderPage:false,quiet:true});}
catch(err){try{await offlineQueue.load();adoptJournal();}catch{state=null;syncFailure='offlineSaveFailed';}offline=!!err.network;authNeeded=err.status===401||err.status===403;if(state){care=null;reminders=null;range=state.vault.synthetic?{from:'2026-09-01',to:'2026-09-28'}:{from:addDays(today(),-28),to:addDays(today(),-1)};if(!offline&&!authNeeded)syncFailure=err.message==='storageLockUnavailable'?err.message:'queueError';}}
if(canRedraw())render();else updateConnectionStatus();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});


