// Presentation only. The existing named inputs remain the single editable record.
const words={
 zh:['分步填写','完整表单','当天情况','时间与频率','部位与痛感','症状与影响','本次用药','其他情况与可能诱因','预防方案有变化','上一步','下一步','核对记录','返回修改','确认保存','查看本次要保存的内容。空白的明细表不会保存。','研究参与（自愿）','当前没有可报名的研究。此处不会登记或发送你的日记，是否参与研究不影响使用。','只显示相关步骤。切换表单会保留已填内容。'],
 en:['Step by step','Full form','Daily check-in','Timing and frequency','Location and pain','Symptoms and impact','Medicines taken','Other details and possible triggers','Change in preventive treatment','Back','Next','Review entries','Edit','Confirm and save','Check what will be saved. Empty detail forms are omitted.','Research participation (optional)','No studies are open here. This section does not enroll you or send your diary. Participation is never required to use the diary.','Only relevant steps are shown. Switch views at any time without losing your entries.'],
 es:['Paso a paso','Formulario completo','Registro del día','Duración y frecuencia','Zona y tipo de dolor','Síntomas e impacto','Medicamentos tomados','Otros datos y posibles desencadenantes','Cambio de tratamiento preventivo','Atrás','Siguiente','Revisar registros','Editar','Confirmar y guardar','Revisa los datos que se guardarán. Los formularios vacíos se omiten.','Participación en estudios (opcional)','No hay estudios abiertos aquí. Esta sección no te inscribe ni envía tu diario. Puedes usar el diario sin participar.','Solo se muestran los pasos pertinentes. Puedes cambiar de vista sin perder tus respuestas.'],
 fr:['Par étapes','Formulaire complet','Bilan du jour','Durée et fréquence','Siège et type de douleur','Symptômes et retentissement','Médicaments pris','Autres précisions et facteurs possibles','Changement de traitement de fond','Retour','Suivant','Vérifier les données','Modifier','Confirmer et enregistrer','Vérifiez les données à enregistrer. Les fiches vides seront ignorées.','Participation à la recherche (facultative)','Aucune étude ouverte ici. Cette rubrique ne vous inscrit à aucune étude et ne transmet pas votre journal. La participation reste facultative.','Seules les étapes utiles sont affichées. Changez de vue sans perdre vos réponses.'],
 ru:['По шагам','Вся форма','Запись за день','Время и частота','Локализация и характер боли','Симптомы и влияние','Принятые лекарства','Дополнения и возможные провоцирующие факторы','Изменение профилактического лечения','Назад','Далее','Проверить записи','Изменить','Подтвердить и сохранить','Проверьте данные перед сохранением. Пустые формы не сохраняются.','Участие в исследованиях (по желанию)','Здесь нет открытого набора. Этот раздел не регистрирует вас и не передаёт ваш дневник. Для ведения дневника участие не требуется.','Показаны только нужные шаги. При смене вида ответы сохраняются.'],
 ar:['خطوة بخطوة','النموذج الكامل','تسجيل اليوم','الوقت والتكرار','موضع الألم وطبيعته','الأعراض وتأثيرها','الأدوية المستخدمة','تفاصيل أخرى ومحفزات محتملة','تغيير العلاج الوقائي','السابق','التالي','مراجعة السجل','تعديل','تأكيد وحفظ','راجع البيانات قبل حفظها. لن تُحفظ النماذج الفارغة.','المشاركة في الأبحاث (اختياري)','لا توجد دراسات متاحة هنا. لن يسجّلك هذا القسم في أي دراسة ولن يرسل يومياتك. يمكنك استخدام اليوميات دون المشاركة.','تظهر الخطوات ذات الصلة فقط. يمكنك تبديل طريقة العرض مع الاحتفاظ بإجاباتك.'],
 hi:['चरणों में भरें','पूरा फ़ॉर्म','आज का विवरण','समय और आवृत्ति','दर्द की जगह और प्रकार','लक्षण और असर','ली गई दवाएँ','अन्य विवरण और संभावित कारण','बचाव के इलाज में बदलाव','पीछे','आगे','विवरण जाँचें','बदलें','पुष्टि करके सहेजें','सहेजने से पहले विवरण जाँचें। खाली फ़ॉर्म नहीं सहेजे जाएँगे।','शोध में भाग लेना (वैकल्पिक)','अभी कोई अध्ययन उपलब्ध नहीं है। यहाँ आपका पंजीकरण नहीं होता और आपकी डायरी नहीं भेजी जाती। डायरी के लिए भाग लेना ज़रूरी नहीं है।','केवल ज़रूरी चरण दिखेंगे। आप बिना जवाब खोए फ़ॉर्म बदल सकते हैं।'],
 ur:['مرحلہ وار','مکمل فارم','دن کی تفصیل','وقت اور تکرار','درد کی جگہ اور نوعیت','علامات اور اثر','لی گئی دوائیں','مزید تفصیل اور ممکنہ محرکات','بچاؤ کے علاج میں تبدیلی','پچھلا','اگلا','اندراج دیکھیں','ترمیم','تصدیق اور محفوظ کریں','محفوظ کرنے سے پہلے تفصیل دیکھیں۔ خالی فارم محفوظ نہیں ہوں گے۔','تحقیق میں شرکت (اختیاری)','فی الحال کوئی مطالعہ دستیاب نہیں۔ یہاں نہ آپ کا اندراج ہوگا نہ آپ کی ڈائری بھیجی جائے گی۔ ڈائری استعمال کرنے کے لیے شرکت ضروری نہیں۔','صرف متعلقہ مراحل دکھائے جاتے ہیں۔ آپ جوابات کھوئے بغیر منظر بدل سکتے ہیں۔']
};
const keys=['guided','full','day','time','pain','symptoms','medications','extra','plan','back','next','review','edit','save','hint','research','researchInfo','help'];
export function guideWords(lang){
  const a=words[lang]||words.en;
  return Object.fromEntries(keys.map((k,i)=>[k,a[i]]));
}
export function guideSteps(episode,medicine){
  return ['day',...(episode?['time','pain','symptoms']:[]),...(medicine?['medications']:[])];
}
function child(parent,tag,text,attribs={}){
  const el=parent.ownerDocument.createElement(tag);
  if(text!=null)el.textContent=text;
  for(const [name,val] of Object.entries(attribs))el.setAttribute(name,val);
  parent.append(el);return el;
}
function caption(node){
  return Array.from(node?.childNodes||[]).filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
}
function detailBox(root,els,title,open){
  const box=child(root,'details',null,{class:'guide-details'});
  child(box,'summary',title);
  root.insertBefore(box,els[0]);box.append(...els);box.open=open;return box;
}
const followFields=[['reportedDurationMinutes','durationStatus','reported'],['reportedFrequency','frequencyStatus','reported'],['symptoms','symptomsStatus','present'],['suspectedTriggers','triggersStatus','present']];
function showDependencies(row,guided,step){
  for(const [name,status,target] of followFields){
    const el=row.querySelector('[name="'+name+'"]');
    const list=el.type==='checkbox';
    const holder=el.closest(list?'fieldset':'.field');
    const answered=list?row.querySelector('[name="'+name+'"]:checked'):el.value||el.validity.badInput;
    // An answer that conflicts with a changed parent is still visible and editable.
    holder.hidden=guided&&(holder.dataset.guidePart!==step||(!answered&&row.querySelector('[name="'+status+'"]').value!==target));
  }
}
function stepFor(el){
  if(el.closest('#unified-medications'))return 'medications';
  if(!el.closest('#unified-episodes'))return 'day';
  return el.closest('[data-guide-part]')?.dataset.guidePart||'time';
}
function assignParts(row){
  const get=name=>row.querySelector('[name="'+name+'"]');
  const map=get('location').closest('fieldset');
  const note=get('notes').closest('label');
  map.after(note);
  const part=(el,step)=>el.dataset.guidePart=step;
  for(const el of row.querySelectorAll('.form-grid > *')){
    const name=el.querySelector('[name]')?.name;
    if(!name)continue;
    if(['location','quality','notes'].includes(name))part(el,'pain');
    else if(['symptoms','symptomsStatus','suspectedTriggers','triggersStatus','type','impact','precision'].includes(name))part(el,'symptoms');
    else part(el,'time');
  }
}
// Read from the same controls as capture(), omitting untouched templates and unchecked alternatives.
function reviewItems(root){
  const groups=new Map();
  for(const fs of root.querySelectorAll('fieldset[data-kind]')){
    if(fs.dataset.templateEmpty==='true')continue;
    const rows=new Map();
    for(const el of fs.querySelectorAll('[name]')){
      if(el.closest('[data-daily-peak][hidden]')||(el.name==='endStatus'&&fs.querySelector('[name=end]')?.value))continue;
      if(['checkbox','radio'].includes(el.type)&&!el.checked)continue;
      if(!el.value.trim()&&!el.closest('[data-daily-peak]'))continue;
      let label=caption(el.closest('label'));
      let value=el.tagName==='SELECT'?el.selectedOptions[0]?.textContent:el.value;
      if(el.type==='radio'||el.type==='checkbox'){
        const title=el.closest('.chips,.status-choices')?.closest('fieldset')?.querySelector('legend');
        value=el.closest('label')?.textContent.trim();
        label=caption(title);
      }
      const id=el.name;
      if(!rows.has(id))rows.set(id,{label,values:[],step:stepFor(el)});
      rows.get(id).values.push(value);
    }
    if(!rows.size)continue;
    const title=fs.querySelector('.entry-heading h3')?.textContent.trim()||'';
    for(const row of rows.values()){
      if(!groups.has(row.step))groups.set(row.step,new Map());
      const entries=groups.get(row.step);
      if(!entries.has(title))entries.set(title,[]);
      entries.get(title).push(row);
    }
  }
  return groups;
}
export function mountGuide(form,state,lang,steps){
  const w=guideWords(lang),editor=form.querySelector(':scope > fieldset'),card=form.querySelector('#unified-day');
  const med=form.querySelector('#unified-medications'),episode=form.querySelector('#unified-episodes');
  const events=Array.from(episode.querySelectorAll('.diary-event'));
  events.forEach(assignParts);
  const daily=card.querySelector('fieldset[data-kind=days]');
  const extra=daily.querySelector('.daily-information');
  daily.append(extra.querySelector('textarea[name=notes]').closest('label'));
  const extraBox=detailBox(daily,[extra],w.extra,!!extra.querySelector('input:checked,textarea:not(:empty),option[selected]:not([value=unknown])'));
  const preventive=card.querySelector('.preventive-assessment');
  const plan=detailBox(preventive,[...preventive.querySelectorAll(':scope > .diary-event,:scope > button')],w.plan,!!preventive.querySelector('[data-template-empty=false]'));
  const head=child(card,'div',null,{class:'guide-header'});
  card.querySelector('.diary-heading').after(head);
  const tabs=child(head,'div',null,{class:'guide-modes'});
  for(const id of ['guided','full']){
    const b=child(tabs,'button',w[id],{type:'button','data-guide-mode':id});
    b.onclick=()=>{state.mode=id;draw();};
  }
  const help=child(head,'p',w.help,{class:'muted'});
  const progress=child(head,'div',null,{class:'guide-progress','aria-live':'polite',tabindex:'-1'});
  const bar=form.querySelector('.diary-savebar'),submit=bar.querySelector('button[type=submit]');
  const back=child(bar,'button',w.back,{type:'button','data-guide-back':''});
  const next=child(bar,'button',w.next,{type:'button','data-guide-next':'',class:'primary'});
  const actions=child(bar,'div',null,{class:'guide-nav'});
  actions.append(back,next,submit);
  bar.append(form.parentElement.querySelector('.voice-launcher'));
  submit.textContent=w.review;
  const review=child(form,'section',null,{id:'diary-review',class:'card',tabindex:'-1'});
  review.hidden=true;
  const jump=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start'});};
  function draw(){
    if(!steps.includes(state.step))state.step='day';
    const g=state.mode==='guided',s=state.step,pos=steps.indexOf(s);
    form.dataset.view=state.mode;
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.guideMode===state.mode));
    progress.hidden=help.hidden=!g;
    progress.replaceChildren();
    child(progress,'strong',w[s]);child(progress,'bdi',(pos+1)+' / '+steps.length);
    child(progress,'progress',null,{value:pos+1,max:steps.length,'aria-label':w[s]});
    daily.hidden=preventive.hidden=g&&s!=='day';
    card.querySelector(':scope > p.muted').hidden=daily.hidden;
    med.hidden=g&&s!=='medications';
    episode.hidden=g&&!['time','pain','symptoms'].includes(s);
    for(const el of episode.querySelectorAll('[data-guide-part]'))el.hidden=g&&el.dataset.guidePart!==s;
    for(const el of episode.querySelectorAll(':scope > p,:scope > details,:scope > button'))el.hidden=g&&s!=='time';
    for(const r of events){
      r.querySelector('[data-assessment]').hidden=g&&s==='pain';
      for(const el of r.querySelectorAll('[data-assessment] > h4,[data-assessment] > p'))el.hidden=g&&s!=='time';
      if(!episode.hidden)showDependencies(r,g,s);
    }
    if(!g){extraBox.open=true;plan.open=true;}
    back.hidden=!g||pos===0;
    next.hidden=!g||pos===steps.length-1;
    submit.hidden=!next.hidden&&!state.canReview;
  }
  function move(s,focus=true){
    state.step=s;draw();
    if(focus)jump(state.mode==='guided'?progress:head);
  }
  back.onclick=()=>move(steps[steps.indexOf(state.step)-1]);
  next.onclick=()=>move(steps[steps.indexOf(state.step)+1]);
  let issueField;
  function clearIssue(){
    if(!issueField)return;
    issueField.removeAttribute('aria-invalid');
    issueField.removeAttribute('aria-describedby');
    form.querySelector('#diary-day-error')?.remove();
    issueField=null;
  }
  form.addEventListener('input',e=>{
    if(issueField&&['start','end','endStatus','at','headache','acute'].includes(e.target.name))clearIssue();
    const row=e.target.closest('.diary-event[data-kind=episodes]');
    if(row)showDependencies(row,state.mode==='guided',state.step);
  });
  function reveal(el){
    state.canReview=true;
    move(stepFor(el),false);
    for(let p=el.parentElement;p&&p!==form;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    el.scrollIntoView({block:'center'});el.focus({preventScroll:true});
  }
  function showIssue(el,message){
    clearIssue();
    const holder=el.closest('.day-choice,.field');
    child(holder,'p',message,{id:'diary-day-error',class:'field-error',role:'alert'});
    el.setAttribute('aria-invalid','true');
    el.setAttribute('aria-describedby','diary-day-error');
    issueField=el;
    reveal(el);
  }
  function close(){
    editor.hidden=bar.hidden=false;
    review.hidden=true;review.replaceChildren();
  }
  function open(onConfirm){
    review.replaceChildren();
    const title=child(review,'h2',w.review);
    child(title,'bdi',' · '+form.querySelector('[name=diaryDate]').value);
    child(review,'p',w.hint,{class:'muted'});
    const groups=reviewItems(editor);
    for(const s of ['day','time','pain','symptoms','medications']){
      if(!groups.has(s))continue;
      const area=child(review,'section',null,{class:'guide-section'});
      const header=child(area,'div',null,{class:'entry-heading'});
      child(header,'h3',w[s]);
      const edit=child(header,'button',w.edit,{type:'button','data-guide-edit':s,class:'smallbutton','aria-label':w.edit+' · '+w[s]});
      edit.onclick=()=>{close();state.mode='guided';state.canReview=true;move(s);};
      for(const [title,rows] of groups.get(s)){
        if(title)child(area,'h4',title);
        const dl=child(area,'dl');
        for(const {label,values} of rows){
          if(label)child(dl,'dt',label);
          child(dl,'dd',values.join(' · '),{dir:'auto',class:label?'':'full'});
        }
      }
    }
    const actions=child(review,'div',null,{class:'actions'});
    child(actions,'button',w.back,{type:'button','data-guide-return':''}).onclick=()=>{close();move(state.step);};
    const confirm=child(actions,'button',w.save,{type:'button','data-guide-confirm':'',class:'primary'});
    confirm.onclick=()=>{if(!review.hidden){close();onConfirm();}};
    editor.hidden=bar.hidden=true;review.hidden=false;jump(review);
  }
  draw();
  return {open,reveal,move,close,showIssue,clearIssue};
}
