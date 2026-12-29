import {icon,lake} from './interface.mjs';
import {renderLoginChoices} from './care-access-ui.mjs';
import {languages,translate,direction,normalizeLanguage,uiText} from './i18n.mjs';
import {careHistoryText} from './care-history-i18n.mjs';
import {accessText} from './care-access-i18n.mjs';
import {workspaceText} from './workspace-i18n.mjs';
import {assessmentText} from './episode-assessment.mjs';
import {copy as scaleCopy} from './daily-scale.mjs';
import {renderCare,renderFeedbackHistory} from './care-ui.mjs';
import {allPlans} from './care-observation.mjs';
import {bindTrace} from './visit-trace.mjs';
import {reportHTML} from './report-view.mjs';
import {requestJSON} from './network.mjs';
import {dateAt,addDays} from './domain.mjs';
import {APP_VERSION} from './release.mjs';
const app=document.querySelector('#app'),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
bindTrace(app,()=>report);
const entryLanguage=new URLSearchParams(location.search).get('lang');
let lang=normalizeLanguage(Object.hasOwn(languages,entryLanguage)?entryLanguage:localStorage.getItem('hd-clinician-language')||'zh'),me=null,patient=null,selected='',report=null,review=null,tab='assessments',draft=null,dirty=false;
// Sign-in-only messages stay in this network-loaded module so an older patient
// offline cache cannot hide validation fixes or require deleting saved records.
const authText={
 zh:{clinicianNameHint:'申请账号时必填（1–80个字符）；已有账号登录时可留空。',invalid_clinician_name:'请填写医生显示姓名（1–80个字符，不能只填空格）。',clinicianCredentialsInvalid:'请填写有效邮箱及12–128位密码。'},
 en:{clinicianNameHint:'Required to request an account (1–80 characters); leave blank when signing in to an existing account.',invalid_clinician_name:'Enter a clinician display name (1–80 characters, not just spaces).',clinicianCredentialsInvalid:'Enter a valid email and a 12–128 character password.'},
 es:{clinicianNameHint:'Obligatorio para solicitar una cuenta (1–80 caracteres); puede dejarse vacío al iniciar sesión.',invalid_clinician_name:'Introduzca el nombre del profesional (1–80 caracteres, no solo espacios).',clinicianCredentialsInvalid:'Introduzca un correo válido y una contraseña de 12–128 caracteres.'},
 fr:{clinicianNameHint:'Obligatoire pour demander un compte (1–80 caractères) ; facultatif pour se connecter à un compte existant.',invalid_clinician_name:'Saisissez le nom du professionnel (1–80 caractères, pas seulement des espaces).',clinicianCredentialsInvalid:'Saisissez un e-mail valide et un mot de passe de 12–128 caractères.'},
 ru:{clinicianNameHint:'Обязательно при заявке на аккаунт (1–80 символов); при входе в существующий аккаунт можно оставить пустым.',invalid_clinician_name:'Введите отображаемое имя врача (1–80 символов, не только пробелы).',clinicianCredentialsInvalid:'Введите действительный e-mail и пароль длиной 12–128 символов.'},
 ar:{clinicianNameHint:'مطلوب لطلب حساب (من 1 إلى 80 حرفًا)؛ يمكن تركه فارغًا عند تسجيل الدخول إلى حساب موجود.',invalid_clinician_name:'أدخل اسم الطبيب المعروض (من 1 إلى 80 حرفًا، وليس مسافات فقط).',clinicianCredentialsInvalid:'أدخل بريدًا إلكترونيًا صالحًا وكلمة مرور من 12 إلى 128 حرفًا.'},
 hi:{clinicianNameHint:'खाते के लिए आवेदन करते समय आवश्यक (1–80 अक्षर); मौजूदा खाते में लॉगिन करते समय खाली छोड़ सकते हैं।',invalid_clinician_name:'चिकित्सक का नाम भरें (1–80 अक्षर, केवल खाली जगह नहीं)।',clinicianCredentialsInvalid:'मान्य ईमेल और 12–128 अक्षरों का पासवर्ड भरें।'},
 ur:{clinicianNameHint:'اکاؤنٹ کی درخواست کے لیے ضروری (1 سے 80 حروف)؛ موجودہ اکاؤنٹ میں لاگ ان کرتے وقت خالی چھوڑ سکتے ہیں۔',invalid_clinician_name:'ڈاکٹر کا نمایاں نام درج کریں (1 سے 80 حروف، صرف خالی جگہیں نہیں)۔',clinicianCredentialsInvalid:'درست ای میل اور 12 سے 128 حروف کا پاس ورڈ درج کریں۔'}
};
const t=k=>authText[lang]?.[k]??accessText(lang,k)??careHistoryText(lang,k)??workspaceText(lang,k)??assessmentText(lang,k)??translate(lang,k),T=k=>e(t(k));
const language=()=>`<select id="clinician-language" aria-label="${T('language')}">${Object.entries(languages).map(([l,n])=>`<option value="${l}" ${l===lang?'selected':''}>${e(n)}</option>`).join('')}</select>`;
function toast(message){const x=document.querySelector('#toast');x.textContent=message;x.classList.add('show');setTimeout(()=>x.classList.remove('show'),7000);}
// A patient can be selected again before an earlier request finishes (A → B → A).
// A generation, rather than the patient ID alone, identifies the active selection.
let selectionGeneration=0;
const obsoleteSelection=Symbol('obsolete patient selection');
function clearPatient(next=''){
 selectionGeneration++;
 selected=next;
 patient=null;
 report=null;
 review=null;
 draft=null;
 dirty=false;
}
function showRequestError(error){
 if(error!==obsoleteSelection)toast(t(error.message));
}
const noticeKey='hd-clinician-session-notice';
function signalSessionChange(){
 // Never share credentials, identifiers or clinical content between tabs.
 try{localStorage.setItem(noticeKey,crypto.randomUUID());}catch{}
}
let checkEpoch=0;
const curtain=document.createElement('main');
curtain.id='clinician-check';
curtain.hidden=true;
app.before(curtain);
function hideWorkspace(failed=false){
 // Keep an unsubmitted form in this tab's DOM during a transient network failure.
 app.hidden=true;
 app.inert=true;
 curtain.innerHTML='<section class="card"><p role="status">'+T(failed?'clinicianCheckFailed':'verifyingClinician')+'</p>'+
  (failed?'<button class="primary">'+T('reloadCare')+'</button>':'')+'</section>';
 curtain.hidden=false;
}
function revealWorkspace(){
 curtain.hidden=true;
 app.inert=false;
 app.hidden=false;
}
function retireSession(){
 checkEpoch++;
 me=null;
 clearPatient();
 render();
 revealWorkspace();
}
function retirePatient(){
 checkEpoch++;
 me.patients=me.patients.filter(row=>row.id!==selected);
 clearPatient();
 render();
 revealWorkspace();
}
function grantFor(account,id){return account.patients.find(row=>row.id===id)?.grantId;}
async function api(route,data){
 const generation=selectionGeneration,owner=me,id=selected;
 const scoped=id&&!['/me','/login','/register','/logout'].includes(route);
 const query=scoped?'?patientId='+encodeURIComponent(id):'';
 const headers={'Content-Type':'application/json','X-CSRF-Token':owner?.csrf||''};
 if(owner)headers['X-Clinician-Id']=owner.user.id;
 if(scoped)headers['X-Care-Grant']=grantFor(owner,id)||'';
 let response;
 try{
  response=await requestJSON('/api/clinician'+route+query,{
   method:data===undefined?'GET':'POST',headers,
   body:data===undefined?undefined:JSON.stringify(data)
  },12000);
 }catch(err){
  if(generation!==selectionGeneration)throw obsoleteSelection;
  if((err.status===401||err.status===403)&&!['/login','/register'].includes(route)){
   if(err.status===403&&['clinician_access_changed','care_authorization_required','care_access_denied'].includes(err.message)&&me)retirePatient();
   else retireSession();
  }
  throw err;
 }
 if(generation!==selectionGeneration)throw obsoleteSelection;
 if(owner&&(
  (route==='/me'&&(response.user.id!==owner.user.id||response.csrf!==owner.csrf))||
  (route==='/patient'&&(response.user.id!==owner.user.id||response.user.patientId!==id))
 )){
  retireSession();
  throw new Error('clinician_session_changed');
 }
 if(owner&&id&&route==='/me'&&(!grantFor(owner,id)||grantFor(response,id)!==grantFor(owner,id))){
  me=response;
  checkEpoch++;
  clearPatient();
  render();
  revealWorkspace();
  throw new Error('clinician_access_changed');
 }
 return response;
}
async function refreshPatient(){patient=await api('/patient');review=null;draft=null;dirty=false;}
function nameError(message=''){
 const input=app.querySelector('#doctor-auth [name=name]'),error=app.querySelector('#doctor-name-error');
 if(!input||!error)return;
 error.textContent=message;error.hidden=!message;
 if(message){input.setAttribute('aria-invalid','true');input.focus();}else input.removeAttribute('aria-invalid');
}
function auth(){return `<div class="auth doctor-signin"><section class="auth-intro"><div class="brand"><img src="/icon.svg" alt=""><div><strong>${T('app')}</strong><small dir="ltr">HEADACHE DIARY LAB</small></div></div>${lake()}<h1>${T('clinicianLogin')}</h1><p>${T('clinicianLoginHint')}</p><p>${T('approvalNotice')}</p><p>${T('onlineCareOnly')}</p></section><section class="auth-card">${language()}${renderLoginChoices('clinician',lang,t)}<form id="doctor-auth"><label class="field">${T('email')}<input name="email" type="email" required maxlength="254" autocomplete="username"></label><label class="field">${T('clinicianPassword')}<input name="password" type="password" required minlength="12" maxlength="128" autocomplete="current-password"></label><label class="field">${T('clinicianName')}<input name="name" maxlength="80" autocomplete="name" aria-describedby="doctor-name-hint doctor-name-error"></label><p id="doctor-name-hint">${T('clinicianNameHint')}</p><p id="doctor-name-error" class="notice" role="alert" hidden></p><div class="actions"><button type="submit" class="primary" value="login">${T('login')}</button><button type="submit" value="register">${T('applyClinician')}</button></div></form><p>${T('clinician_pending')}</p></section></div>`;}
function diaryDetails(row){
 // Only translate predefined codes. A patient's own words can look like a label key.
 const entries=[];
 function add(label,value){
  if(value==null||value==='')return;
  entries.push(`<dt>${e(label)}</dt><dd dir="auto">${e(value)}</dd>`);
 }
 for(const key of ['headache','acute','migraine','endStatus','impact','dailyImpact','preventiveTaken','drugClass','recurrence']){
  if(row[key]!=null)add(t(key),t(row[key]));
 }
 if(row.dayPeak!=null)add(scaleCopy[lang].q2,row.dayPeak);
 for(const key of ['location','quality','symptoms','suspectedTriggers','exposures']){
  if(Array.isArray(row[key]))add(t(key),row[key].map(t).join(' · '));
 }
 for(const key of ['intensity','start','end','beforePain','adverse','reason']){
  add(t(key),row[key]);
 }
 for(const key of ['reportedDurationMinutes','reportedFrequency','responseNote']){
  add(uiText(lang,'voice',key),row[key]);
 }
 if(row.followup){
  add(t('followupAt'),row.followup.at);
  for(const key of ['painFree','functionRecovered']){
   if(row.followup[key]!=null)add(t(key),t(row.followup[key]));
  }
 }
 add(t('generated'),row.updatedAt);
 return entries.join('');
}
function diary(){const v=patient.vault;return `<section class="card"><h2>${T('reviewDiary')}</h2><p>${T('revision')}: ${v.revision} · ${T('timezone')}: <bdi>${e(v.timezone)}</bdi></p>${[['days','daily'],['episodes','episodes'],['medications','medications'],['preventives','preventiveTab']].map(([kind,label])=>`<details><summary>${T(label)} · ${v[kind].length}</summary>${[...v[kind]].reverse().map(r=>`<article class="care-record"><strong><bdi>${e(r.date||r.start||r.at)}</bdi></strong><p dir="auto">${e(kind==='days'?t(r.headache):r.name||((r.location||[]).map(t).join(' · ')+' · '+(r.intensity??'—')+'/10'))}</p>${kind==='days'?`<p>${T('acute')}: ${e(t(r.acute))}</p>`:''}${r.dose?`<p>${T('planDose')}: ${e(r.dose)} ${e(r.unit)}</p>`:''}${r.regimen?`<p dir="auto">${e(r.regimen)}</p>`:''}${r.notes?`<p dir="auto">${e(r.notes)}</p>`:''}<details><summary>${T('reportDetails')}</summary><dl>${diaryDetails(r)}</dl></details></article>`).join('')}</details>`).join('')}<h3>${T('feedbackHistory')}</h3>${allPlans(patient.care).map(p=>`<article class="care-record"><h4>${e(p.medication)}</h4><p>${e(p.start||'—')} · ${e(p.instructions||'')}</p>${renderFeedbackHistory(patient.care,p,{lang,t,expanded:true,timeZone:v.timezone})}</article>`).join('')||`<p>${T('noCare')}</p>`}</section>`;}
// Supervisor draft 0.5 pp.42–43. Use the authorized report snapshot only.
// The patient's separate assessment stays on their device.
function followup05(report, lang) {
  const zh = lang === 'zh'
  const title = ({
    zh:'复诊核对 · 患者表第 14 页', en:'Follow-up review · Patient page 14',
    es:'Revisión de seguimiento', fr:'Revue de suivi', ru:'Проверка на повторном приёме',
    ar:'مراجعة المتابعة', hi:'फ़ॉलो-अप की समीक्षा', ur:'فالو اپ کا جائزہ'
  })[lang] || 'Follow-up review'
  const lines = [zh
    ? '成人审阅稿 · 请患者当面出示第 14 页。此处只读取已授权摘要，不接收量表答案。'
    : 'Adult review draft · Ask the patient to show page 14. Only the authorized report is used. No questionnaire answers are transferred.']
  const scale = report.dailyScale || (report.clinicalProfile && report.clinicalProfile.dailyScale)
  if(scale && scale.version===1 && Number.isInteger(scale.eligible) && scale.eligible>0) {
    for(const [label,count,known] of [[zh?'自报头痛':'Reported headache',scale.headache,scale.known],
      [zh?'自报急性用药':'Reported acute use',scale.acute,scale.acuteKnown]]) {
      if(!Number.isInteger(count)||!Number.isInteger(known)||count<0||count>known||known>scale.eligible) continue
      const gap=scale.eligible-known
      const value=known ? count+' / '+known : '—'
      lines.push(zh ? label+' · '+value+' 个已知日 · '+gap+' 天不明 · 应记录完整日内可能有 '+count+'–'+(count+gap)+' 天'
        : label+' · '+value+' known days · '+gap+' unknown · possible total '+count+'–'+(count+gap)+' in eligible complete days')
    }
  }
  lines.push(...(zh ? [
    '① 先问新症状、过敏和处置情况。记录上次和本次日期、处置时效、交接对象与时间。',
    '② 核对两个时段的起止、来源及可比性。估计值另标，不可比时不算变化率。缺失日保留范围。',
    '③ 单列第 5 页活动 2–3 级 / 可评日，分别列出不清楚和不适用。旧日记的活动分档及第 14 页回忆均不能直接换算。',
    '④ 用相同单位核对活动目标、实际治疗变化、疗效、不适与困难。必要时核对第 6、8、11、12 页。',
    '⑤ 在原有评估栏记录患者优先问题、下一步、复评时间与责任人、提前就医条件。此提示不代替审阅或签署。'
  ] : [
    '① Review new symptoms, allergies and actions first. Record visit dates, urgency, handover and time.',
    '② Check dates, sources and comparability of both periods. Flag estimates, show bounds for gaps and omit rates for unlike periods.',
    '③ Keep page 5 levels 2–3 / rated days, unknown and not applicable separate. Do not convert earlier diary categories or page 14 recall.',
    '④ Compare goals in the same units, actual treatment changes, benefit, adverse effects and barriers. Check pages 6, 8, 11 and 12 as needed.',
    '⑤ Record priorities, next steps, review date, responsible person and reasons for earlier care in the usual assessment. These prompts do not complete or sign a review.'
  ]))
  return {title:title+' · 0.5'+(zh || lang==='en' ? '' : ' (EN)'),lines}
}

function followup05Panel(report) {
 const info=followup05(report,lang);
 return `<details class="card"><summary>${e(info.title)}</summary><div dir="ltr" lang="${lang==='zh'?'zh':'en'}">${info.lines.map(line=>`<p>${e(line)}</p>`).join('')}</div></details>`;
}
function summary(){
 const vault=patient.vault;
 const today=dateAt(Date.now(),vault.timezone);
 const dates=vault.days.map(d=>d.date).filter(date=>date<=today).sort();
 const to=report?.summary.to||dates.at(-1)||today;
 const earliest=addDays(to,-364);
 const from=report?.summary.from||(!dates.length?today:dates[0]>earliest?dates[0]:earliest);
 return `<section class="card"><h2>${T('reviewSummary')}</h2><form id="doctor-report"><div class="form-grid"><label class="field">${T('from')}<input name="from" type="date" required value="${e(from)}"></label><label class="field">${T('to')}<input name="to" type="date" required value="${e(to)}"></label></div><button class="primary" type="submit">${T('generate')}</button></form><label class="field">${T('reportHistory')}<select id="report-history"><option value="">${T('chooseReport')}</option>${[...patient.vault.reports].reverse().map(r=>`<option value="${e(r.id)}" ${report?.id===r.id?'selected':''}>${e(r.summary.from)} → ${e(r.summary.to)} · ${e(r.createdAt)} · ${e(r.language)}</option>`).join('')}</select></label>${report?`<button data-action="print">${T('print')}</button>`:''}</section>${report?reportHTML(report)+followup05Panel(report):''}<section class="card"><form id="doctor-review">${['diary','feedback','summary'].map((k,i)=>`<label class="check"><input type="checkbox" name="${k}" required>${T(['reviewCheckDiary','reviewCheckFeedback','reviewCheckSummary'][i])}</label>`).join('')}<button type="submit" class="primary" ${!report?'disabled':''}>${T('completeReview')}</button></form>${review?`<p class="notice" role="status">${T('reviewComplete')} <bdi>${e(review.at)}</bdi></p>`:`<p>${T('care_review_required')}</p>`}</section>`;}
function render(){document.documentElement.lang=lang;document.documentElement.dir=direction(lang);document.title=t('workspaceTitle')+' · '+APP_VERSION;if(!me){app.innerHTML=auth();return;}app.innerHTML=`<div class="clinician-shell"><header class="topbar"><h1>${icon('access')}${T('workspaceTitle')}</h1><div class="actions">${language()}<a class="button" href="/" target="_blank" rel="noopener">${T('patientEntry')}</a><button data-action="logout">${T('logout')}</button></div></header><main><p class="notice">${T('approvalNotice')}</p><section class="card"><h2>${e(me.user.name)}</h2><p>${T('careCode')}: <bdi class="care-code">${e(me.user.code)}</bdi></p><label class="field">${T('authorizedPatients')}<select id="patient-select" aria-label="${T('authorizedPatients')}"><option value="">${T('choosePatient')}</option>${me.patients.map(p=>`<option value="${e(p.id)}" ${selected===p.id?'selected':''}>${e(p.label)}</option>`).join('')}</select></label><button data-action="refresh">${T('reloadCare')}</button>${!me.patients.length?`<p>${T('noAuthorizedPatients')}</p>`:''}</section>${patient?`<nav class="care-steps"><a href="#doctor-diary">${T('reviewDiary')}</a><a href="#doctor-summary">${T('reviewSummary')}</a><a href="#doctor-advice">${T('reviewAdvice')}</a></nav><section id="doctor-diary">${diary()}</section><section id="doctor-summary">${summary()}</section><section id="doctor-advice"><h2>${T('reviewAdvice')}</h2>${renderCare({care:patient.care,state:patient,tab,draft,reportId:review?.reportId||report?.id,lang,t})}</section>`:''}<footer>${T('onlineCareOnly')} · ${APP_VERSION}</footer></main></div>`;}
function leave(){return !dirty||confirm(t('unsavedWorkspace'));}
app.addEventListener('input',ev=>{if(ev.target.closest('#doctor-auth')&&ev.target.name==='name')nameError();if(ev.target.closest('#care-form'))dirty=true;});
app.addEventListener('change',async ev=>{
 if(app.inert)return;
 const {id,value}=ev.target;
 try{
  if(id==='clinician-language'){
   if(!leave()){ev.target.value=lang;return;}
   lang=normalizeLanguage(value);
   localStorage.setItem('hd-clinician-language',lang);
   dirty=false;
   render();
  }
  if(id==='patient-select'){
   if(!leave()){ev.target.value=selected;return;}
   clearPatient(value);
   render(); // A failed request must never leave the preceding diary under a new label.
   if(selected){
    await refreshPatient();
    render();
   }
  }
  if(id==='report-history'){
   if(!leave()){ev.target.value=report?.id||'';return;}
   report=patient.vault.reports.find(r=>r.id===value)||null;
   review=null;
   dirty=false;
   render();
  }
 }catch(err){showRequestError(err);}
});
app.addEventListener('click',async ev=>{if(app.inert)return;const b=ev.target.closest('[data-action]');if(!b)return;try{const a=b.dataset.action;if(a==='print'){window.print();return;}if(!leave())return;if(a==='logout'){await api('/logout',{});retireSession();signalSessionChange();}if(a==='refresh'||a==='care-refresh'){me=await api('/me');if(selected)await refreshPatient();}if(a==='care-tab'){tab=b.dataset.tab;draft=null;dirty=false;}if(a==='care-cancel'){draft=null;dirty=false;}if(a==='care-edit'||a==='care-amend'){tab=b.dataset.kind==='patientPlans'?'plans':b.dataset.kind;draft=structuredClone(patient.care[b.dataset.kind].find(r=>r.id===b.dataset.id));if(a==='care-amend'){draft.previousId=draft.id;delete draft.id;draft.status='draft';draft.amendReason='';}dirty=false;}if(a==='care-evidence'){report=patient.care.assessments.find(r=>r.id===b.dataset.id).report;review=null;}render();if(a==='care-evidence')document.querySelector('#doctor-summary').scrollIntoView();}catch(err){showRequestError(err);}});
app.addEventListener('submit',async ev=>{ev.preventDefault();if(app.inert)return;const f=ev.target,fd=new FormData(f),b=ev.submitter;b&&(b.disabled=true);try{if(f.id==='doctor-auth'){const action=b?.value||'login';nameError();if(action==='register'){const name=String(fd.get('name')||'').trim();if(!name||name.length>80){nameError(t('invalid_clinician_name'));toast(t('invalid_clinician_name'));return;}fd.set('name',name);}const login=await api('/'+action,Object.fromEntries(fd));if(action==='register'){f.reset();toast(t('clinician_pending'));return;}signalSessionChange();
const workspace=await api('/me');
if(login.userId!==workspace.user.id)throw new Error('clinician_session_changed');
me=workspace;render();}if(f.id==='doctor-report'){if(!leave())return;const nextReport=await api('/report',{...Object.fromEntries(fd),language:lang});const nextPatient=await api('/patient');if(!f.isConnected)return;patient=nextPatient;report=nextReport;review=null;draft=null;dirty=false;render();document.querySelector('#doctor-summary').scrollIntoView();}if(f.id==='doctor-review'){if(!leave())return;const nextReview=await api('/review',{reportId:report?.id,checks:Object.fromEntries(['diary','feedback','summary'].map(k=>[k,fd.has(k)]))});if(!f.isConnected)return;review=nextReview;render();document.querySelector('#doctor-advice').scrollIntoView();}if(f.id==='care-form'){const record=Object.fromEntries(fd);if(f.dataset.id)record.id=f.dataset.id;if(f.dataset.previous)record.previousId=f.dataset.previous;if(record.completedAt)record.completedAt=new Date(record.completedAt).toISOString();const result=await api('/save',{kind:f.dataset.careKind,record,revision:patient.care.revision,reviewId:review?.id,operationId:crypto.randomUUID()});patient.care=result.care;draft=null;dirty=false;render();toast(t('saved'));}}catch(err){if(err===obsoleteSelection)return;const message=f.id==='doctor-auth'?(err.message==='invalid_credentials_format'?'clinicianCredentialsInvalid':b?.value==='register'&&err.message==='invalid_care_text'?'invalid_clinician_name':err.message):err.message;if(message==='invalid_clinician_name')nameError(t(message));toast(t(message));}finally{if(b?.isConnected)b.disabled=false;}});
window.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue='';}});
// A change notification only triggers a server check. Never adopt another tab's session.
async function checkAccess(mask=true){
 if(!me||document.hidden)return;
 const round=++checkEpoch;
 if(mask)hideWorkspace();
 try{
  const current=await api('/me');
  if(round!==checkEpoch)return;
  // A different patient's authorization can change while this form is being edited.
  // Refresh the selector without destroying the active, still authorized form.
  if(JSON.stringify(me.patients)!==JSON.stringify(current.patients)){
   me=current;
   if(!selected)render();
   else{
    const list=app.querySelector('#patient-select');
    list.replaceChildren(new Option(t('choosePatient'),''),...me.patients.map(p=>new Option(p.label,p.id)));
    list.value=selected;
   }
  }
  revealWorkspace();
 }catch(err){
  if(err===obsoleteSelection)return;
  if(round===checkEpoch&&me)hideWorkspace(true);
  else if(!me||!selected)showRequestError(err);
 }
}
function suspend(){
 if(!me)return;
 checkEpoch++;
 hideWorkspace();
}
curtain.addEventListener('click',ev=>{if(ev.target.closest('button'))checkAccess();});
window.addEventListener('storage',event=>{
 if(event.key===noticeKey){
  if(me){retireSession();toast(t('clinician_session_changed'));}
  else selectionGeneration++;
 }else if(event.key==='hd-care-access-notice')checkAccess();
});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',ev=>{if(ev.persisted)checkAccess();});
window.addEventListener('focus',()=>checkAccess());
window.addEventListener('offline',()=>{if(me){checkEpoch++;hideWorkspace(true);}});
window.addEventListener('online',()=>checkAccess());
document.addEventListener('visibilitychange',()=>document.hidden?suspend():checkAccess());
setInterval(()=>checkAccess(false),30000);
try{me=await api('/me');}catch{}render();
