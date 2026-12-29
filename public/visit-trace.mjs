import {translate} from './i18n.mjs';
import {copy as daily} from './daily-scale.mjs';
import {dateAt,validDate} from './domain.mjs';

export const traceCopy = {
  "zh": {
    "show": "查看日期",
    "close": "收起明细",
    "snapshot": "摘要生成时的记录",
    "included": "计入的日期",
    "other": "其余有记录的日期",
    "missing": "缺失或不清楚",
    "blank": "当天未填日记",
    "yes": "自报头痛",
    "no": "自报无头痛",
    "starts": "当天新发作",
    "carry": "从前一天延续",
    "taken": "自报使用急性药物",
    "notTaken": "自报未使用急性药物",
    "medication": "有用药明细",
    "review": "需核对",
    "legacy": "这份摘要未保存可核对的逐日依据。请重新生成摘要后查看。",
    "peak": "当日最高疼痛",
    "unknown": "头痛状态不清楚",
    "unknownAcute": "急性用药不清楚"
  },
  "en": {
    "show": "View dates",
    "close": "Close details",
    "snapshot": "Records at the time of the summary",
    "included": "Dates counted",
    "other": "Other recorded dates",
    "missing": "Missing or unknown",
    "blank": "No diary entry",
    "yes": "Headache reported",
    "no": "No headache reported",
    "starts": "Attacks starting that day",
    "carry": "Continued from the previous day",
    "taken": "Acute medicine use reported",
    "notTaken": "Reported no acute medicine use",
    "medication": "Medication entry",
    "review": "Needs review",
    "legacy": "This summary lacks verifiable daily details. Generate a new summary to see them.",
    "peak": "Worst pain that day",
    "unknown": "Headache status unknown",
    "unknownAcute": "Acute medicine use unknown"
  },
  "es": {
    "show": "Ver fechas",
    "close": "Cerrar detalles",
    "snapshot": "Registros al generar el resumen",
    "included": "Fechas incluidas",
    "other": "Otras fechas registradas",
    "missing": "Datos ausentes o desconocidos",
    "blank": "Sin entrada en el diario",
    "yes": "Refirió dolor de cabeza",
    "no": "Refirió no tener dolor de cabeza",
    "starts": "Crisis iniciadas ese día",
    "carry": "Continuación del día anterior",
    "taken": "Declaró usar medicación aguda",
    "notTaken": "Declaró no usar medicación aguda",
    "medication": "Registro de medicación",
    "review": "Requiere revisión",
    "legacy": "Este resumen no tiene detalles diarios verificables. Genere otro para verlos.",
    "peak": "Dolor máximo del día",
    "unknown": "Se desconoce si hubo dolor",
    "unknownAcute": "Uso de medicación aguda desconocido"
  },
  "fr": {
    "show": "Voir les dates",
    "close": "Fermer le détail",
    "snapshot": "Données lors de la création du résumé",
    "included": "Dates comptabilisées",
    "other": "Autres dates renseignées",
    "missing": "Données manquantes ou inconnues",
    "blank": "Aucune saisie ce jour",
    "yes": "Céphalée signalée",
    "no": "Absence de céphalée déclarée",
    "starts": "Crises débutant ce jour",
    "carry": "Suite de la veille",
    "taken": "Prise déclarée d’un traitement de crise",
    "notTaken": "Aucune prise de traitement de crise déclarée",
    "medication": "Prise consignée",
    "review": "À vérifier",
    "legacy": "Ce résumé ne contient pas de détails quotidiens vérifiables. Générez un nouveau résumé pour les consulter.",
    "peak": "Douleur maximale du jour",
    "unknown": "Présence de céphalée inconnue",
    "unknownAcute": "Prise d’un traitement de crise inconnue"
  },
  "ru": {
    "show": "Посмотреть даты",
    "close": "Скрыть сведения",
    "snapshot": "Записи на момент создания сводки",
    "included": "Учтённые даты",
    "other": "Другие даты с записями",
    "missing": "Данные отсутствуют или неизвестны",
    "blank": "Нет записи за день",
    "yes": "Отмечена головная боль",
    "no": "Отмечено отсутствие головной боли",
    "starts": "Начало приступов в этот день",
    "carry": "Продолжение со вчерашнего дня",
    "taken": "Отмечен приём лекарства от приступа",
    "notTaken": "Отмечено отсутствие приёма лекарства от приступа",
    "medication": "Запись о приёме лекарства",
    "review": "Требуется проверка",
    "legacy": "В этой сводке нет проверяемых данных по дням. Создайте новую сводку.",
    "peak": "Самая сильная боль за день",
    "unknown": "Наличие головной боли неизвестно",
    "unknownAcute": "Приём лекарства от приступа неизвестен"
  },
  "ar": {
    "show": "عرض التواريخ",
    "close": "إغلاق التفاصيل",
    "snapshot": "السجلات عند إعداد الملخص",
    "included": "التواريخ المحتسبة",
    "other": "تواريخ أخرى مسجلة",
    "missing": "بيانات مفقودة أو غير معروفة",
    "blank": "لا يوجد سجل يومي",
    "yes": "أبلغ عن صداع",
    "no": "أبلغ عن عدم وجود صداع",
    "starts": "نوبات بدأت في ذلك اليوم",
    "carry": "استمرار من اليوم السابق",
    "taken": "أبلغ عن تناول دواء للنوبة",
    "notTaken": "أبلغ عن عدم تناول دواء للنوبة",
    "medication": "سجل لتناول الدواء",
    "review": "تحتاج إلى مراجعة",
    "legacy": "لا تتوفر تفاصيل يومية قابلة للتحقق في هذا الملخص. أنشئ ملخصًا جديدًا للاطلاع عليها.",
    "peak": "أشد ألم في ذلك اليوم",
    "unknown": "حالة الصداع غير معروفة",
    "unknownAcute": "تناول دواء النوبة غير معروف"
  },
  "hi": {
    "show": "तारीखें देखें",
    "close": "विवरण बंद करें",
    "snapshot": "सारांश बनाते समय की प्रविष्टियाँ",
    "included": "गिनती में शामिल तारीखें",
    "other": "दर्ज की गई अन्य तारीखें",
    "missing": "जानकारी नहीं या अज्ञात",
    "blank": "डायरी में प्रविष्टि नहीं",
    "yes": "सिरदर्द बताया",
    "no": "सिरदर्द न होना बताया",
    "starts": "उस दिन शुरू हुए दौरे",
    "carry": "पिछले दिन से जारी",
    "taken": "दौरे की दवा लेना बताया",
    "notTaken": "दौरे की दवा न लेना बताया",
    "medication": "दवा की प्रविष्टि",
    "review": "जाँच आवश्यक",
    "legacy": "इस सारांश में जाँच के लिए दैनिक विवरण नहीं हैं। उन्हें देखने के लिए नया सारांश बनाएँ।",
    "peak": "उस दिन का सबसे तेज़ दर्द",
    "unknown": "सिरदर्द की स्थिति अज्ञात",
    "unknownAcute": "दौरे की दवा का उपयोग अज्ञात"
  },
  "ur": {
    "show": "تاریخیں دیکھیں",
    "close": "تفصیل بند کریں",
    "snapshot": "خلاصہ بناتے وقت کے اندراجات",
    "included": "شمار کی گئی تاریخیں",
    "other": "دیگر درج شدہ تاریخیں",
    "missing": "معلومات موجود نہیں یا نامعلوم",
    "blank": "ڈائری میں کوئی اندراج نہیں",
    "yes": "سر درد بتایا گیا",
    "no": "سر درد نہ ہونے کی اطلاع دی گئی",
    "starts": "اس دن شروع ہونے والے دورے",
    "carry": "پچھلے دن سے جاری",
    "taken": "دورے کی دوا لینے کی اطلاع دی گئی",
    "notTaken": "دورے کی دوا نہ لینے کی اطلاع دی گئی",
    "medication": "دوا کا اندراج",
    "review": "جائزہ درکار ہے",
    "legacy": "اس خلاصے میں تصدیق کے لیے روزانہ کی تفصیلات موجود نہیں ہیں۔ انہیں دیکھنے کے لیے نیا خلاصہ بنائیں۔",
    "peak": "اس دن کا شدید ترین درد",
    "unknown": "سر درد کی کیفیت نامعلوم",
    "unknownAcute": "دورے کی دوا کا استعمال نامعلوم"
  }
};

const esc = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dailyMetrics = ['daysKnown','headDays','avgPeak','peakKnown','limited','unable','acute'];
export const cardMetrics = ['headacheDays','newEpisodes','acuteDays','coverage'];

export function hasTrace(report) {
  const s = report?.summary;
  if (report?.visitEvidenceVersion !== 1 || !Array.isArray(s?.calendar) ||
      !s.eligibleDays || s.eligibleDays !== s.calendar.length) return false;
  let today;
  try { today = dateAt(report.createdAt,s.timezone); } catch { return false; }
  // No lookup in a subsequently edited diary or in a different patient's state.
  return s.calendar.every((d,i,rows)=>validDate(d?.date) && d.date >= s.from && d.date <= s.to &&
    d.date < today && (!i || rows[i-1].date < d.date));
}

const known = v => v === 'yes' || v === 'no';
const rated = d => d.status === 'yes' && Number.isInteger(d.peak) && d.peak >= 1 && d.peak <= 10;
const groupBy = {
  headacheDays: d => d.episode || d.status === 'yes' ? 'included' : d.status === 'no' ? 'other' : 'missing',
  newEpisodes: d => d.starts ? 'included' : d.episode || known(d.status) ? 'other' : 'missing',
  acuteDays: d => d.medication || d.acute === 'yes' ? 'included' : d.acute === 'no' ? 'other' : 'missing',
  coverage: d => known(d.status) ? 'included' : 'missing',
  headDays: d => known(d.status) ? d.status === 'yes' ? 'included' : 'other' : 'missing',
  avgPeak: d => rated(d) ? 'included' : d.status === 'no' ? 'other' : 'missing',
  limited: d => d.impact === 'limited' ? 'included' : d.impact ? 'other' : 'missing',
  unable: d => d.impact === 'unable' ? 'included' : d.impact ? 'other' : 'missing',
  acute: d => d.acute === 'yes' ? 'included' : d.acute === 'no' ? 'other' : 'missing'
};
groupBy.daysKnown = groupBy.coverage;
groupBy.peakKnown = groupBy.avgPeak;

export function groupDates(report,key) {
  if (!hasTrace(report) || !Object.hasOwn(groupBy,key)) return null;
  const groups={included:[], other:[], missing:[]};
  for (const d of report.summary.calendar) groups[groupBy[key](d)].push(d);
  return groups;
}

function describe(day,key,L) {
  const c=traceCopy[L], acute=key==='acuteDays'||key==='acute';
  const pieces=[];
  if (!day.recorded) pieces.push(c.blank);
  if (acute) {
    if(day.recorded) pieces.push(day.acute==='yes'?c.taken:day.acute==='no'?c.notTaken:c.unknownAcute);
    if(day.medication) pieces.push(c.medication);
  } else {
    if(day.recorded) pieces.push(known(day.status)?c[day.status]:c.unknown);
    if(day.starts) pieces.push(c.starts+' × '+day.starts);
    if(day.continued) pieces.push(c.carry);
    if(rated(day)) pieces.push(c.peak+' '+day.peak+'/10');
    if(day.impact) pieces.push(translate(L,day.impact));
  }
  const conflict=acute ? day.medication && day.acute==='no' : day.conflict;
  const flag=conflict ? '<strong class="trace-review">'+esc(c.review)+'</strong>' : '';
  return '<li><bdi dir="ltr">'+esc(day.date)+'</bdi><span>'+pieces.map(esc).join(' · ')+flag+'</span></li>';
}

export function traceHTML(report,key) {
  const groups=groupDates(report,key);
  if(!groups) return '';
  const L=report.language,c=traceCopy[L],label=dailyMetrics.includes(key)?daily[L][key]:translate(L,key);
  const rows=Object.entries(groups).map(([id,days])=>{
    if(!days.length && id==='other')return '';
    const heading=esc(c[id])+' · '+days.length;
    const body='<ul>'+days.map(d=>describe(d,key,L)).join('')+'</ul>';
    return id==='included' ? '<h4>'+heading+'</h4>'+body :
      '<details><summary>'+heading+'</summary>'+body+'</details>';
  }).join('');
  return '<div class="trace-heading"><h3>'+esc(label)+'</h3><button type="button" data-trace-close>'+esc(c.close)+'</button></div>'+
    '<p class="muted">'+esc(c.snapshot)+' · <bdi>'+esc(report.summary.timezone)+'</bdi></p>'+rows;
}

export function tracePanel(id) {
  return '<section class="visit-trace no-print" id="'+id+'" tabindex="-1" hidden></section>';
}

export function bindTrace(root,getReport) {
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-trace-key],[data-trace-close]');
    const paper=button?.closest('#report-paper');
    if(!paper)return;
    const report=getReport();
    const active=paper.querySelector('[data-trace-key][aria-expanded="true"]');
    for(const panel of paper.querySelectorAll('.visit-trace')){
      panel.hidden=true;
      panel.replaceChildren();
    }
    active?.setAttribute('aria-expanded','false');
    if(button===active || button.hasAttribute('data-trace-close')){
      active?.focus();
      return;
    }
    if(!report?.id || report.id!==paper.dataset.traceReport)return;
    const html=traceHTML(report,button.dataset.traceKey);
    if(!html)return;
    const panel=paper.querySelector('#'+button.getAttribute('aria-controls'));
    panel.innerHTML=html;
    panel.setAttribute('aria-label',panel.querySelector('h3').textContent);
    panel.hidden=false;
    button.setAttribute('aria-expanded','true');
    panel.scrollTop=0;
    panel.focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
  });
}

