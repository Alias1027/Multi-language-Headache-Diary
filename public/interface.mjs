// Local artwork and presentation labels. No network resources or clinical rules.
const paths = {
  patient:'M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 16a2 2 0 0 1 2-2h14M8 10h2l1.7-3 2.1 6 1.5-3H17',
  advice:'M20 14a4 4 0 0 1-4 4H9l-5 3v-5a4 4 0 0 1-1-3V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Zm-8.5-7v7m-3.5-3.5h7',
  report:'M5 3h10l4 4v14H5zM14 3v5h5M9 17v-4m3 4v-7m3 7v-2',
  settings:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M13 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  pen:'m15 5 4 4M4 20l4.5-1L21 6.5 17.5 3 5 15.5 4 20Zm10 0h6',
  lock:'M6 10h12a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 6 10Zm1.5 0V7a4.5 4.5 0 0 1 9 0v3M12 14v3',
  theme:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  logout:'M10 4H5v16h5m4-13 5 5-5 5m5-5H9',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  preferences:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1c0-8 16-8 16 0v1',
  access:'M3 4v4a5 5 0 0 0 10 0V4m-10 0h2m6 0h2M8 13v2a5 5 0 0 0 10 0v-2m3-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  reminders:'M19 12V9A7 7 0 0 0 5 9v3l-2 5h18l-2-5m-9 8q2 2 4 0',
  privacy:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5Zm-3 9 2 2 4-4',
  sync:'M3 12a9 9 0 0 1 16-5l2 2m0-5v5h-5M21 12a9 9 0 0 1-16 5l-2-2m0 5v-5h5',
  data:'M4 6c0-4.5 16-4.5 16 0s-16 4.5-16 0Zm0 0v12c0 4.5 16 4.5 16 0V6M4 12c0 4.5 16 4.5 16 0',
  research:'M9 3h6m-5 0v6l-6 10q-.7 2 1.5 2h13q2.2 0 1.5-2L14 9V3M8.5 14h7',
  weather:'M3 12h4l3-8 4 16 3-8h4',
  pill:'M5 19a4.5 4.5 0 0 1 0-6.4L13 4.5a4.6 4.6 0 0 1 6.5 6.4L11.4 19a4.5 4.5 0 0 1-6.4 0ZM9.5 8.5l6.3 6.3',
  activity:'M12 3a9 9 0 1 0 9 9M10 9l-3 4 4 3 9-11'
}
export function icon(key) {
  return '<svg aria-hidden="true" class="ui-icon ui-'+(paths[key]?key:'settings')+'" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[key]||paths.settings)+'"/></svg>'
}

// The same mountain lake is used at dawn and at night. All decorative marks
// are separate from the calendar, so none of the shapes encode patient data.
export function lake(){
  const grove=(trees,color)=>trees.map(([x,y,k])=>'<path fill="var(--'+color+')" transform="translate('+x+' '+y+') scale('+k+')" d="M0 0 -7 24 -4 22 -12 39 -7 37 -16 55 -10 52 -19 72 -2 69 -2 85 2 85 2 69 19 72 10 52 16 55 7 37 12 39 4 22 7 24Z"/>').join('')
  return `<svg class="lake" aria-hidden="true" focusable="false" viewBox="0 0 760 240" preserveAspectRatio="xMidYMid slice">
    <circle cx="474" cy="90" r="84" fill="var(--sun)" opacity=".12"/>
    <circle cx="474" cy="90" r="57" fill="var(--sun)" opacity=".18"/>
    <circle cx="474" cy="90" r="37" fill="var(--sun)"/>
    <g fill="none" stroke="var(--mist)" stroke-linecap="round">
      <path d="M323 64h79m-61 7h98m53 20h90m-37-10h74M166 94h181m-80-8h41" stroke-width="4" opacity=".65"/>
      <path d="M287 59h40m86 5h22m133 34h116m-161-1h17M270 111h93" stroke-width="2"/>
    </g>
    <path fill="var(--far)" d="M0 122Q90 65 221 118C278 89 290 99 329 85Q354 73 376 80L452 116Q490 127 518 112L571 82Q595 69 618 78Q642 83 680 62T760 45V194H0Z"/>
    <path fill="var(--mid)" d="M0 117C130 96 164 51 244 92C332 133 356 120 400 137Q458 154 518 139Q557 119 604 119C659 111 689 62 760 76V171H0Z"/>
    <path fill="var(--mist)" opacity=".56" d="M172 122q56-7 110 6t120 5q40 0 78 15l-82-3q-121-19-226-9Zm306 25q102-40 185-32l-64 10-73 24Z"/>
    <path fill="var(--ridge)" d="M0 98C100 89 209 112 286 135Q314 149 391 157L0 167ZM493 157Q559 147 612 126T760 91V160Z"/>
    <path fill="var(--water)" d="M0 157H760V240H0Z"/>
    <path fill="var(--mist)" opacity=".8" d="M186 158H675L478 164ZM232 168h123l-69 3ZM324 193h172l-100 3Z"/>
    <path d="M433 161h83m-66 5h50m-36 6h43m-57 6h39m-20 8h33m-46 12h25m-8 9h22" stroke="var(--reflection)" stroke-width="3" opacity=".85" stroke-linecap="round"/>
    <path d="M410 98q7-5 14 1 3-9 14-10m102-38q7-3 11 3 4-8 13-7m-41-7q4-3 8 1 3-6 8-6" stroke="var(--near)" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path fill="var(--ridge)" d="M760 132Q697 124 636 152Q601 166 547 170Q629 173 705 172L760 165Z"/>
    ${grove([[595,131,.43],[607,119,.51],[617,127,.4],[631,96,.78],[645,118,.55],[655,107,.66],[664,125,.43],[687,81,1.06],[742,60,1.18]],'ridge')}
    <path d="M760 155Q695 142 648 172T521 199L585 204L760 214Z" fill="var(--near)"/>
    ${grove([[638,144,.45],[650,149,.39],[670,123,.78],[700,98,1.08],[721,112,.82],[746,70,1.41],[760,104,.9]],'near')}
    <path fill="var(--pine)" d="M760 160Q713 164 691 184T612 213Q566 218 535 240H760ZM0 151Q152 142 225 174T358 230L430 240H0Z"/>
    ${grove([[680,163,.56],[704,137,.91],[732,108,1.23],[750,140,1.02],[263,144,.7],[279,162,.53],[310,187,.31]],'pine')}
    <g fill="none" stroke="var(--ridge)" stroke-width="2" stroke-linecap="round" opacity=".7">
      <path d="M324 179h42m-8 6h46m133-7h54M388 210h47m64 9h45m-52 11h18"/>
    </g></svg>`
}

const copy = {
  zh:['填写日记','有头痛','无头痛','状态不明','急性用药记录','记录冲突'],
  en:['Write entry','Headache','No headache','Unknown','Acute dose logged','Conflicting records'],
  es:['Escribir en el diario','Con dolor','Sin dolor','Sin datos claros','Toma registrada','Datos en conflicto'],
  fr:['Remplir le journal','Céphalée','Pas de céphalée','Inconnu','Prise consignée','Données contradictoires'],
  ru:['Заполнить дневник','Была боль','Без боли','Неизвестно','Записан приём лекарства','Расхождение данных'],
  ar:['تدوين اليوميات','صداع','لا صداع','غير معروف','جرعة مسجّلة','بيانات متعارضة'],
  hi:['डायरी भरें','सिरदर्द','सिरदर्द नहीं','अज्ञात','दवा दर्ज','रिकॉर्ड में अंतर'],
  ur:['ڈائری بھریں','سر درد','سر درد نہیں','نامعلوم','دوا درج ہے','متضاد اندراجات']
}

export function welcome({lang,day,title,badge,canEnter}) {
  const date = new Intl.DateTimeFormat(lang,{timeZone:'UTC', calendar:'gregory', year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date(day+'T12:00:00Z'))
  return `<header class="welcome">
    ${lake()}<div class="welcome-copy"><div class="welcome-title"><h1>${title}</h1>${badge}</div>
    <time datetime="${day}">${icon('calendar')}${date}</time>
    ${canEnter?`<button class="primary" type="button" data-action="write-diary">${icon('pen')}${(copy[lang]||copy.en)[0]}</button>`:''}</div></header>`
}

export function diaryCalendar(rows,lang) {
  const [,yes,no,unknown,med,conflict]=copy[lang]||copy.en
  const labels={yes,no,unknown}
  const days=rows.map(d=>{
    const state=d.conflict?'conflict':d.episode||d.status==='yes'?'yes':d.status==='no'?'no':'unknown'
    const text=[d.date.replace(/[^0-9-]/g,''),d.conflict?conflict:labels[state],d.medication?med:''].filter(Boolean).join(' · ')
    return `<div role="img" class="day ${state}${d.medication?' med':''}" title="${text}" aria-label="${text}">${Number(d.date.slice(8))}</div>`
  })
  const keys={yes,no,unknown,med}
  if(rows.some(d=>d.conflict))keys.conflict=conflict
  return `<div class="calendar">${days.join('')}</div>
    <div class="calendar-key">${Object.entries(keys).map(([key,label])=>`<span><i aria-hidden="true" class="${key}"></i>${label}</span>`).join('')}</div>`
}

