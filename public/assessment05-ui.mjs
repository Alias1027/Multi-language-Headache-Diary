import {getPages, checkPage, summarizePage, getSafety, diaryEvidence} from './assessment05.mjs';
import {validDate} from './domain.mjs';
import {renderPainMap} from './pain-map.mjs';
import {translate} from './i18n.mjs';

const entry = {
  zh:['综合评估','选填 · 仅中文和英文 · 导师待审 · 仅存本机，不上传'],
  en:['Comprehensive assessment','Optional · Chinese and English only · Pending supervisor review · Device only, no upload'],
  es:['Evaluación integral','Opcional · Solo en chino e inglés · Pendiente de revisión del supervisor · Solo en este dispositivo, sin subir datos'],
  fr:['Évaluation complète','Facultatif · Chinois et anglais uniquement · En attente de révision par le superviseur · Stockage local sans envoi'],
  ru:['Комплексная оценка','По желанию · Только на китайском и английском · Ожидает проверки руководителем · Только на устройстве, без отправки'],
  ar:['التقييم الشامل','اختياري · بالصينية والإنجليزية فقط · بانتظار مراجعة المشرف · يُحفظ على الجهاز دون رفع البيانات'],
  hi:['समग्र आकलन','वैकल्पिक · केवल चीनी और अंग्रेज़ी · पर्यवेक्षक की समीक्षा बाकी है · केवल इस डिवाइस पर, कोई अपलोड नहीं'],
  ur:['جامع جائزہ','اختیاری · صرف چینی اور انگریزی میں · نگران کا جائزہ باقی ہے · صرف اس ڈیوائس پر محفوظ، اپ لوڈ نہیں ہوتا']
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  form:'M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12l1 1 2-2m3 1h2m-8 5h8',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  safety:'M10.25 4a2 2 0 0 1 3.5 0l8 14a2 2 0 0 1-1.75 3H4a2 2 0 0 1-1.75-3zM12 9v4m0 4v.2',
  lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM12 15v2'
};
const icon = key => `<svg aria-hidden="true" class="a05-icon a05-icon-${key}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
export function assessmentEntry(lang) {
  const [title, hint] = entry[lang] || entry.en;
  return `<button type="button" data-action="assessment05" class="a05-entry" aria-haspopup="dialog">${icon("form")}<span><strong>${esc(title)} <bdi>0.5</bdi></strong><small>${esc(hint)}</small></span>${icon("arrow")}</button>`;
}
const words = {
  zh:{
    close:'返回日记', home:'全部模块', title:'综合评估', status:'成人自填 · 导师待审', amend:'修订原因（可选）', language:'English',
    local:'仅本机加密保存。不会改写日记、上传、共享或纳入日记导出。',
    retention:'退出后资料仍留在此浏览器，需用原账号查看。清除站点数据或更换设备后无法恢复。请勿在共用设备填写。',
    demo:'演示账号只用于模拟填写。退出后评估和草稿会清除。',
    intro:'仅供试填，不用于诊断。按需要选一个模块，任何问题都可以跳过。可分次填写，也可以重复记录。',
    initial:'首次就诊', optional:'按需记录', follow:'复诊', drafts:'继续草稿', new:'新建', edit:'返回修改', revise:'修订', revision:'版本',
    history:'历史记录', summary:'当面核对', summaryHint:'供医生当面核对，仅显示已确认的最新版本。可展开查看原始回答。', empty:'尚未确认保存任何记录。', saved:'已确认保存在本机', earlier:'旧版本',
    day:'关联日记日期', dayHint:'可选择日记中的日期或自行指定。仅用于对照，不会新增或修改日记。', daySaved:'已有日记', dayMissing:'此日期未见已保存日记',
    selectDay:'从已保存日记中选择', episode:'从已保存发作中选择', episodeHint:'选择后仅填入发作编号。请核对日期，跨日发作可保留不同日期。', evidence:'当前已保存日记对照', snapshot:'确认时的已保存日记对照', noData:'当前无可用对照，请核对时间范围。',
    map:'点图辅助填写部位', insert:'将选中部位追加到文字中', mapHint:'仅保存下方文字。可添加多个部位，再自行编辑。', tooLong:'追加后超出字数限制，请先缩短文字。',
    missing:'未填', completed:'已填', review:'核对本模块', reviewing:'核对回答', confirm:'确认保存', blank:'本模块尚无回答，可返回跳过或继续填写。', skip:'稍后再填',
    draftSaved:'草稿已在本机加密保存', saving:'正在保存草稿…', error:'未能读写本地评估。请保留此页，检查浏览器存储后再试。', invalid:'请检查此项的格式、范围或选项组合。', dateError:'请检查日期。', 
    discard:'删除草稿', sureDiscard:'仅删除这份草稿？历史记录不会改变。', clear:'清除本账号的本地评估', sureClear:'永久清除此账号在本浏览器的全部评估、修订和草稿？此操作无法撤销，原日记会保留。',
    conflict:'该记录已在另一标签页更改。请重新打开以核对最新版本。', lose:'最新修改未能保存。仍要放弃未保存的修改并退出吗？', excerpt:'已填内容节选', original:'全部回答（含未填项）', next:'下一组', dateAll:'所有日期', dateFilter:'按关联日期筛选'
  },
  en:{
    close:'Back to diary', home:'All modules', title:'Comprehensive assessment', status:'Adult form · Pending supervisor review', amend:'Reason for revision (optional)', language:'简体中文',
    local:'Encrypted on this device only. No diary changes, uploads, sharing or inclusion in diary exports.',
    retention:'After sign-out, use the same account in this browser. Clearing site data or changing devices prevents recovery. Avoid shared devices.',
    demo:'For simulated use only. Signing out of this demo clears assessments and drafts.',
    intro:'For review only, not for diagnosis. Choose any module and skip any question. You can return later or add another record.',
    initial:'First visit', optional:'As needed', follow:'Follow-up', drafts:'Resume a draft', new:'New', edit:'Back to edit', revise:'Revise', revision:'Version',
    history:'History', summary:'In-person review', summaryHint:'For review with your clinician. Only the latest confirmed versions are shown. Expand for original answers.', empty:'No confirmed records yet.', saved:'Confirmed and saved locally', earlier:'Earlier version',
    day:'Linked diary date', dayHint:'Pick a diary date or choose your own. This link never creates or changes diary entries.', daySaved:'Diary available', dayMissing:'No saved diary entry for this date',
    selectDay:'Choose a saved diary date', episode:'Choose a saved attack', episodeHint:'This fills only the attack ID. Check the date. Attacks can span more than one day.', evidence:'Current saved diary comparison', snapshot:'Saved diary comparison at confirmation', noData:'Comparison unavailable. Check the date range.',
    map:'Use diagrams for location', insert:'Append selected locations to text', mapHint:'Only the text below will be saved. You can add multiple areas and edit the text.', tooLong:'Too long to append. Shorten the text first.',
    missing:'Unanswered', completed:'Answered', review:'Review module', reviewing:'Review answers', confirm:'Confirm and save', blank:'No answers yet. You can skip this module or continue editing.', skip:'Finish later',
    draftSaved:'Draft encrypted on this device', saving:'Saving draft…', error:'Could not read or save local assessments. Keep this page open and check browser storage.', invalid:'Check the format, range or combination of answers.', dateError:'Check the date.',
    discard:'Delete draft', sureDiscard:'Delete only this draft? Saved versions will be kept.', clear:'Clear local assessments for this account', sureClear:'Permanently delete all assessments, revisions and drafts for this account in this browser? This cannot be undone. Diary entries will remain.',
    conflict:'This record changed in another tab. Reopen to review the latest version.', lose:'Latest changes could not be saved. Discard unsaved changes and exit?', excerpt:'Selected answers', original:'All answers, including skipped items', next:'Next group', dateAll:'All dates', dateFilter:'Filter by linked date'
  }
};

const hasValue = value => Array.isArray(value) ? value.length > 0 : Boolean(String(value ?? '').trim());
const filled = answers => Object.values(answers).filter(hasValue).length;
const groupFields = page => {
  const groups = [];
  for (const field of page.fields) {
    if (groups.at(-1)?.title !== field.group || groups.length === 0) groups.push({title:field.group, fields:[]});
    groups.at(-1).fields.push(field);
  }
  return groups;
};
const lines = items => items?.length ? `<ul>${items.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : '';
const latest = (bag, item) => !bag.records.some(row => row.previous === item.id);
const find = (list, id) => list.find(row => row.id === id);
const conflict = () => new Error('assessmentConflict');

// A separate dialog leaves the guided and full diary controls mounted. The vault
// passed here is a snapshot of confirmed diary data and is always read-only.
export async function openAssessment({lang, date, vault, store, temporary = false}) {
  if (document.getElementById('assessment05')) return;
  let locale = lang === 'zh' ? 'zh' : 'en', t, pages;
  let bag, current, mode = 'home', filter = '', busy = false, closed = false;
  let timer, dirty = false, savingDraft = false, writing = Promise.resolve(), unwatch;
  const dialog = document.createElement('dialog');
  dialog.id = 'assessment05';
  dialog.dir = 'ltr';
  dialog.setAttribute('aria-labelledby', 'a05-title');
  const done = new Promise(resolve => {
    dialog.onclose = () => { dialog.remove(); resolve(); };
  });
  function reset() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    unwatch?.();
    window.removeEventListener('beforeunload', warn);
    document.removeEventListener('visibilitychange', onHide);
    dialog.replaceChildren();
    dialog.close();
  }
  function warn(event) {
    if (dirty || savingDraft) { event.preventDefault(); event.returnValue = ''; }
  }
  function onHide() { if (document.hidden && dirty) flush().catch(showError); }
  function say(text, error = false) {
    const area = dialog.querySelector('[data-a05-status]');
    if (area) { area.textContent = text; area.classList.toggle('warning', error); }
  }
  function showError(err) {
    if (err.message === 'assessmentAccountChanged') return reset();
    say(err.message === 'assessmentConflict' ? t.conflict : t.error, true);
  }
  function button(action, text, id = '', css = '') {
    return `<button type="button" data-a05="${action}" data-id="${esc(id)}" class="${css}">${esc(text)}</button>`;
  }
  const pageOf = row => find(pages, row.page);
  const format = iso => new Date(iso).toLocaleString(locale, {timeZone:vault.timezone, dateStyle:'medium', timeStyle:'short'});
  const title = row => `${esc(pageOf(row).title)} · ${esc(row.date || t.missing)}`;
  function list(rows, action) {
    return rows.map(row => `<div class="a05-row"><button type="button" data-a05="${action}" data-id="${esc(row.id)}"><strong>${title(row)}</strong>
      <small>${esc(format(row.savedAt))} · ${action === 'resume' ? `${t.completed} ${filled(row.answers)}/${pageOf(row).fields.length}` : `${t.revision} ${row.revision} ${latest(bag,row) ? '' : ' · ' + t.earlier}`}</small></button>
      ${action === 'resume' ? button('discard',t.discard,row.id,'smallbutton') : ''}</div>`).join('');
  }
  function home() {
    const section = (heading, rows) => `<section><h2>${heading}</h2><div class="a05-grid a05-menu">${rows.map(page => `<button type="button" data-a05="new" data-id="${page.id}"><span>${String(page.id).padStart(2,'0')}</span>${esc(page.title)}</button>`).join('')}</div></section>`;
    return `<p class="a05-intro">${t.intro}</p><p class="a05-local">${icon("lock")}<span>${t.local} ${temporary ? t.demo : t.retention}</span></p>
      <p class="a05-safety">${icon("safety")}<span>${esc(getSafety(locale))}</span></p>
      <div class="actions">${button('history',t.history+' · '+bag.records.length)}${button('summary',t.summary,'','primary')}</div>
      ${bag.drafts.length ? `<section><h2>${t.drafts}</h2>${list(bag.drafts,'resume')}</section>` : ''}
      ${section(t.initial,pages.slice(0,2))}${section(t.optional,pages.slice(2,13))}${section(t.follow,pages.slice(13))}
      ${bag.records.length || bag.drafts.length ? button('clear',t.clear,'','danger') : ''}`;
  }
  function helper(field) {
    if (['attackId','p7AttackId'].includes(field.key) && vault.episodes.length) {
      const attacks = [...vault.episodes].sort((a,b) => b.start.localeCompare(a.start));
      return `<label class="field">${t.episode}<select data-a05-episode="${esc(field.key)}"><option value="">—</option>${attacks.map(row =>
        `<option value="${esc(row.id)}">${esc(format(row.start))} · ${esc(row.id)}</option>`).join('')}</select></label><small>${t.episodeHint}</small>`;
    }
    if (field.key === 'siteText') {
      return `<details class="a05-map"><summary>${t.map}</summary>${renderPainMap(locale, code => translate(locale,code)).replaceAll('name="location"','name="_a05Map"')}
        <p>${t.mapHint}</p>${button('append',t.insert)}</details>`;
    }
    return '';
  }
  function fieldHTML(field) {
    const {key,type,label,options,min,max} = field;
    const name = `name="${esc(key)}"`, answer = current.answers[key];
    const range = (min != null ? ` min="${esc(min)}"` : '') + (max != null ? ` max="${esc(max)}"` : '');
    const formatHint = /^month[123]$/.test(key) ? "YYYY-MM" : /^p6(Dose[123]At|At2|At24|At48)$/.test(key) ? "YYYY-MM-DD HH:mm" : type === 'text' && /^(?:[HMA][123]|two[123]|drug[1-4]m[123]|sleepDays|headDays|acuteDays|lostDays|missingDays)$/.test(key) ? "0 / ≈2 / U / NA" : "";
    const hint = formatHint ? ` <bdi>(${formatHint})</bdi>` : type === 'number' && min != null && max != null ? ` <bdi>(${min}–${max})</bdi>` : '';
    if (type === 'multi') {
      return `<fieldset><legend>${esc(label)}</legend><div class="chips">${options.map(o =>
        `<label class="chip"><input type="checkbox" ${name} value="${esc(o.value)}" ${answer?.includes(o.value) ? 'checked' : ''}>${esc(o.label)}</label>`).join('')}</div></fieldset>`;
    }
    let control;
    if (type === 'single') control = `<select ${name}><option value="">— ${t.missing} —</option>${options.map(o =>
      `<option value="${esc(o.value)}" ${answer === o.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    else if (type === 'memo') control = `<textarea dir="auto" maxlength="2000" ${name}>${esc(answer)}</textarea>`;
    else control = `<input ${name} type="${type}" value="${esc(answer)}" ${type === 'text' ? 'dir="auto" maxlength="240"' : range} ${type === 'number' ? 'step="any"' : ''}>`;
    return `${helper(field)}<label class="field"><span>${esc(label)}${hint}</span>${control}</label>`;
  }
  const savedDay = day => vault.days.some(row => row.date === day) ? t.daySaved : t.dayMissing;
  function edit() {
    const page = pageOf(current), groups = groupFields(page);
    const dates = vault.days.map(row => row.date).sort().reverse();
    return `<h2><span class="a05-num">${String(page.id).padStart(2,"0")}</span>${esc(page.title)}</h2><p>${esc(page.hint)}</p>
      <form id="a05-form" novalidate autocomplete="off">
      <div class="a05-link">
      <div class="a05-grid"><label class="field">${t.day}<input name="_a05Day" type="date" required value="${esc(current.date)}"></label>
      ${dates.length ? `<label class="field">${t.selectDay}<select data-a05-day><option value="">—</option>${dates.map(d => `<option>${esc(d)}</option>`).join('')}</select></label>` : ''}</div>
      <small><strong data-a05-linked>${savedDay(current.date)}</strong> · ${t.dayHint}</small></div>
      ${current.previous ? `<label class="field">${t.amend}<input name="_a05Reason" dir="auto" maxlength="240" value="${esc(current.reason || '')}"></label>` : ''}
      ${groups.map(({title,fields},index) => `<details class="a05-group" ${index === 0 ? 'open' : ''}><summary><span class="a05-index">${index+1}/${groups.length}</span><span>${esc(title || page.title)}</span><small data-count></small></summary>
        <div class="a05-fields">${fields.map(field => `<div data-key="${esc(field.key)}">${fieldHTML(field)}</div>`).join('')}</div>
        ${index + 1 < groups.length ? button('next',t.next,index+1) : ''}</details>`).join('')}
      </form>`;
  }
  function responseHTML(field, row) {
    const value = row.answers[field.key];
    const show = v => field.options?.find(o => o.value === v)?.label ?? v;
    const answer = Array.isArray(value) ? value.map(show).join(' · ') : show(value);
    return `<div><dt>${esc(field.label)}</dt><dd dir="auto" class="${hasValue(value) ? '' : 'muted'}">${hasValue(value) ? esc(answer) : t.missing}</dd></div>`;
  }
  function comparison(row, language) {
    const {from,to} = row.answers;
    if (row.page !== 14 || !validDate(from) || !validDate(to)) return [];
    try { return diaryEvidence(vault,from,to,language); }
    catch { return [words[language].noData]; }
  }
  function review(row, compact = false) {
    const page = pageOf(row);
    const answers = groupFields(page).map(group => `<h3>${esc(group.title)}</h3><dl>${group.fields.map(field => responseHTML(field,row)).join('')}</dl>`).join('');
    const live = comparison(row,locale);
    const evidence = row.comparison?.[locale] ?? live;
    const different = row.comparison && JSON.stringify(evidence) !== JSON.stringify(live);
    const summary = summarizePage(row.page,row.answers,locale);
    const excerpt = compact && !summary.length
      ? page.fields.filter(field => hasValue(row.answers[field.key])).slice(0,3).map(field => responseHTML(field,row)).join('')
      : '';
    return `<section class="a05-review">
      <h2>${title(row)}</h2>
      <small>${row.revision ? `${t.revision} ${row.revision} · ${esc(format(row.savedAt))} · ` : ''}${t.completed} ${filled(row.answers)}/${page.fields.length}</small>
      ${row.reason ? `<p>${t.amend} · <bdi>${esc(row.reason)}</bdi></p>` : ''}
      ${lines(summary)}
      ${excerpt ? `<h3>${t.excerpt}</h3><dl>${excerpt}</dl>` : ''}
      ${evidence.length ? `<div class="notice"><strong>${row.comparison ? t.snapshot : t.evidence}</strong>${lines(evidence)}</div>` : ''}
      ${different && live.length ? `<div class="notice"><strong>${t.evidence}</strong>${lines(live)}</div>` : ''}
      ${compact ? `<details><summary>${t.original}</summary>${answers}</details>` : answers}</section>`;
  }
  function history() {
    const summary = mode === 'summary';
    const rows = bag.records.filter(row => !summary || latest(bag,row));
    const dates = [...new Set(rows.map(row => row.date))].sort().reverse();
    const matches = rows.filter(row => !filter || row.date === filter);
    return `<h2>${t[mode]}</h2><p>${summary ? t.summaryHint : t.local}</p>
      ${!dates.length ? `<p>${t.empty}</p>` : `<label class="field">${t.dateFilter}<select data-a05-filter>
        <option value="">${t.dateAll}</option>${dates.map(day => `<option ${day === filter ? 'selected' : ''}>${esc(day)}</option>`).join('')}</select></label>
        ${summary ? matches.map(row => review(row,true)).join('') : list(matches,'view')}`}`;
  }
  function paint(status = '') {
    if (closed) return;
    t = words[locale];
    pages = getPages(locale);
    let content = '', actions = '';
    if (!bag) content = '';
    else if (mode === 'home') content = home();
    else if (mode === 'history' || mode === 'summary') content = history();
    else if (mode === 'edit') {
      content = edit();
      actions = button('skip',t.skip) + button('review',t.review,'','primary');
    } else if (mode === 'preview') {
      content = `<p class="a05-safety">${icon("safety")}<span>${esc(getSafety(locale))}</span></p><strong>${t.reviewing}</strong>` + review(current);
      actions = button('edit',t.edit) + button('save',t.confirm,'','primary');
    } else if (mode === 'view') {
      content = review(current);
      actions = button('history',t.history) + (latest(bag,current) ? button('revise',t.revise,'','primary') : '');
    }
    dialog.lang = locale;
    dialog.innerHTML = `<header><div class="a05-tools">
      ${button('close',t.close)}${mode !== 'home' ? button('home',t.home) : ''}${button('language',t.language)}</div>
      <h1 id="a05-title" tabindex="-1">${t.title} <bdi>0.5</bdi> <small>${t.status}</small></h1>
      ${mode === "edit" ? `<div class="a05-progress"><progress aria-label="${t.completed}" max="${pageOf(current).fields.length}" value="0"></progress><span data-a05-total></span></div>` : ""}</header>
      <div class="a05-body">${content}</div>
      <div class="a05-footer"><div role="status" aria-live="polite" data-a05-status>${esc(status)}</div><div class="actions">${actions}</div></div>`;
    dialog.querySelector('#a05-title').focus({preventScroll:true});
    if (mode === 'edit') counts();
  }
  function counts() {
    const groups = groupFields(pageOf(current));
    const meter = dialog.querySelector(".a05-progress progress");
    meter.value = filled(current.answers);
    dialog.querySelector("[data-a05-total]").textContent = t.completed + " " + meter.value + "/" + meter.max;
    dialog.querySelectorAll('.a05-group').forEach((el, index) => {
      const group = groups[index];
      el.querySelector('[data-count]').textContent = t.completed+' '+group.fields.filter(f => hasValue(current.answers[f.key])).length+'/'+group.fields.length;
    });
    dialog.querySelector('[data-a05-linked]').textContent = savedDay(current.date);
  }
  function change(event) {
    if (closed || mode !== 'edit') return;
    const control = event.target;
    const form = dialog.querySelector('#a05-form');
    if (control.closest('[data-pain-map]')) return;
    if (control.hasAttribute('data-a05-day')) {
      if (!control.value) return;
      form.elements._a05Day.value = control.value;
      control.value = '';
    }
    if (control.hasAttribute('data-a05-episode')) {
      if (!control.value) return;
      form.elements[control.dataset.a05Episode].value = control.value;
      control.value = '';
    }
    form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
    const data = new FormData(form);
    current.date = data.get('_a05Day');
    if(current.previous) current.reason=String(data.get('_a05Reason') || '').slice(0,240);
    for (const field of pageOf(current).fields) {
      const value = field.type === 'multi' ? data.getAll(field.key) : data.get(field.key);
      if (hasValue(value)) current.answers[field.key] = value;
      else delete current.answers[field.key];
    }
    counts();
    dirty = true;
    say(t.saving);
    clearTimeout(timer);
    timer = setTimeout(() => flush().catch(showError), 250);
  }
  // Serialize autosaves and re-read the account inside every transaction.
  // A stale tab cannot silently replace a newer draft or resurrect a saved one.
  function flush() {
    clearTimeout(timer);
    const write = async () => {
      if (closed || !dirty) return;
      const row = structuredClone(current);
      const prev = row.sequence;
      row.sequence++;
      row.savedAt = new Date().toISOString();
      dirty = false;
      savingDraft = true;
      try {
        bag = await store.update(data => {
          const existing = find(data.drafts,row.id);
          if ((existing?.sequence ?? 0) !== prev || find(data.records,row.id)) throw conflict();
          data.drafts = [row,...data.drafts.filter(d => d.id !== row.id)];
        });
        if (closed) return;
        current.sequence = row.sequence;
        if (!dirty) say(t.draftSaved);
      } catch (error) { dirty = true; throw error; }
      finally { savingDraft = false; }
    };
    writing = writing.catch(() => {}).then(write);
    return writing;
  }
  function draft(page, source = null) {
    current = {id:crypto.randomUUID(), page, date:source?.date || date, sequence:0, previous:source?.id || null, answers:structuredClone(source?.answers || {})};
    mode = 'edit';
  }
  function valid() {
    const form = dialog.querySelector('#a05-form');
    const invalid = form.querySelector(':invalid');
    const key = invalid?.name ?? checkPage(current.page,current.answers);
    if (key) {
      const target = invalid || [...form.querySelectorAll('[name]')].find(el => el.name === key);
      if (target) {
        const section = target.closest('.a05-group');
        if (section) section.open = true;
        target.setAttribute('aria-invalid','true');
        target.focus();
        target.scrollIntoView({block:'center'});
      }
      const field = pageOf(current).fields.find(field => field.key === key);
      say(key === '_a05Day' ? t.dateError : [field?.group?.length <= 24 ? field.group : '',t.invalid].filter(Boolean).join(' · '),true);
      return false;
    }
    if (!filled(current.answers)) { say(t.blank); return false; }
    return true;
  }
  async function commit() {
    if (mode !== 'preview' || checkPage(current.page,current.answers) || !filled(current.answers)) return;
    const row = structuredClone(current);
    row.savedAt = new Date().toISOString();
    if (row.page === 14) row.comparison = {zh:comparison(row,'zh'),en:comparison(row,'en')};
    bag = await store.update(data => {
      if (find(data.drafts,row.id)?.sequence !== row.sequence || find(data.records,row.id)) throw conflict();
      const previous = find(data.records,row.previous);
      if (row.previous && (!previous || !latest(data,previous))) throw conflict();
      row.revision = (previous?.revision ?? 0) + 1;
      data.records.unshift(row);
      data.drafts = data.drafts.filter(d => d.id !== row.id);
    });
    current = row;
    mode = 'view';
    paint(t.saved);
  }
  async function run(action,id) {
    if (busy || closed) return;
    if (action === 'skip') action = 'home';
    if (action === 'next') {
      const next = dialog.querySelectorAll('.a05-group')[Number(id)];
      next.open = true;
      next.querySelector('summary').focus();
      next.scrollIntoView({block:'start'});
      return;
    }
    if (action === 'append') {
      const selected = [...dialog.querySelectorAll('[name="_a05Map"]:checked')];
      if (!selected.length) return;
      const input = dialog.querySelector('[name="siteText"]');
      const value = [input.value, ...selected.map(box => translate(locale,box.value))].filter(Boolean).join(' · ');
      if (value.length > input.maxLength) { say(t.tooLong,true); return; }
      input.value = value;
      selected.forEach(box => { box.checked = false; });
      change({target:input});
      input.focus();
      return;
    }
    busy = true;
    dialog.setAttribute('aria-busy','true');
    const form = dialog.querySelector('#a05-form');
    if (form) form.inert = true;
    try {
      try { await flush(); }
      catch (error) {
        if (action === 'close' && confirm(t.lose)) { reset(); return; }
        throw error;
      }
      if (closed) return;
      if (action === 'close') { reset(); return; }
      if (action === 'save') { await commit(); return; }
      if (action === 'review') {
        if (current.previous && !current.sequence) { dirty = true; await flush(); }
        if (form) form.inert = false;
        if (!valid()) return;
        mode = 'preview';
      }
      if (action === 'language') {
        locale = locale === 'zh' ? 'en' : 'zh';
        if (form) {
          const expanded = [...form.querySelectorAll('.a05-group')].map(el => el.open);
          const offset = dialog.querySelector('.a05-body').scrollTop;
          paint();
          dialog.querySelectorAll('.a05-group').forEach((el,i) => { el.open = expanded[i]; });
          dialog.querySelector('.a05-body').scrollTop = offset;
          return;
        }
      }
      if (['home','history','summary','resume','view','revise'].includes(action)) bag = await store.read();
      if (['home','history','summary'].includes(action)) { mode = action; current = null; filter = ''; }
      if (action === 'new') draft(Number(id));
      if (action === 'resume' || action === 'view') {
        const item = find(action === 'resume' ? bag.drafts : bag.records,id);
        if (!item) throw conflict();
        current = structuredClone(item);
        mode = action === 'resume' ? 'edit' : 'view';
      }
      if (action === 'edit') mode = 'edit';
      if (action === 'revise') {
        if (!find(bag.records,current.id) || !latest(bag,current)) throw conflict();
        draft(current.page,current);
      }
      if (action === 'discard') {
        if (!confirm(t.sureDiscard)) return;
        const seq = find(bag.drafts,id)?.sequence;
        bag = await store.update(data => {
          if (!seq || find(data.drafts,id)?.sequence !== seq) throw conflict();
          data.drafts = data.drafts.filter(row => row.id !== id);
        });
      }
      if (action === 'clear') {
        if (!confirm(t.sureClear)) return;
        bag = await store.clear();
      }
      paint();
    } catch (error) { showError(error); }
    finally {
      busy = false;
      dialog.removeAttribute('aria-busy');
      if (form) form.inert = false;
    }
  }
  dialog.onclick = event => {
    const button = event.target.closest('[data-a05]');
    if (button) run(button.dataset.a05,button.dataset.id);
  };
  dialog.oninput = change;
  dialog.onchange = event => {
    if (event.target.hasAttribute('data-a05-filter')) { filter = event.target.value; paint(); }
  };
  dialog.onsubmit = event => { event.preventDefault(); run('review'); };
  dialog.oncancel = event => { event.preventDefault(); run('close'); };
  document.body.append(dialog);
  dialog.showModal();
  window.addEventListener('beforeunload', warn);
  document.addEventListener('visibilitychange', onHide);
  unwatch = store.watch(reset);
  paint();
  try { bag = await store.read(); paint(); }
  catch (error) { showError(error); }
  return done;
}
