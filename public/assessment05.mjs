// Adult assessment, patient form 0.5, independent of the daily diary and its schema.
// Stable answer keys are language-independent. Never turn an unanswered item into a negative.
function getSafety(lang) {
  return lang === 'en'
    ? 'Get emergency help now for sudden severe headache or headache with new weakness, trouble speaking, vision loss, confusion or a seizure. Even if better, do not wait to finish this form.'
    : '若突然剧烈头痛，或头痛伴新发无力、说话困难、视力丧失、意识异常或抽搐，即使好转也请立即寻求急诊帮助，不要等填完表。'
}

function getPages(lang = 'zh') {
  const out = []
  const tr = s => s.split('|')[lang === 'en' ? 1 : 0]
  let p, group = ''
  function page(id, title, hint) {
    p = { id, title: tr(title), hint: tr(hint), fields: [] }
    out.push(p)
    group = ''
  }
  function g(s) { group = tr(s) }
  function q(key, label, type = 'text', opts = '', min, max) {
    const options = opts ? opts.split(';').map(s => {
      const [value, zh, en] = s.split('|')
      return { value, label: lang === 'en' ? en : zh }
    }) : []
    const f = {key, label:tr(label), type, options, group}
    if (min != null) { f.min = min; f.max = max }
    p.fields.push(f)
  }
  const n = (key,label,min=0,max=10) => q(key,label,'number','',min,max)
  const yn = 'y|是|Yes;n|否|No;u|不清楚|Unsure'
  const yna = yn + ';na|不适用|Not applicable'
  const neither = ';none|均无|None;u|不清楚|Unsure'
  const visit = 'first|初次|First;follow|复诊|Follow-up'
  const source = 'diary|日记|Diary;calendar|日历|Calendar;recall|回忆|Recall'
  page(1,'首诊快速问卷|First visit',
    '首诊先填第 1、2 页。以自己的左右为准，只填代号，请勿写姓名或证件号。有新变化或以下风险请先告诉医护人员。|For a first visit, start with pages 1 and 2. Use your own left and right. Use a code only, no names or personal IDs. Tell staff promptly about changes or warning signs.')
  g('基本情况|About you')
  q('code','个人代号（选填）|Personal code (optional)')
  n('age','年龄（成人版，岁）|Age (adults, years)',18,130)
  q('langUsed','填写语言|Language used','single','zh|中文|Chinese;en|英文|English')
  q('writer','填写人|Completed by','single','self|本人|Self;proxy|他人代填|Proxy')
  q('assisted','曾获协助|Received help','single',yn)
  q('sex','性别|Sex')
  q('role','职业或日常角色|Occupation or daily role')
  q('height','身高（选填，厘米）|Height (optional, cm)')
  q('weight','体重（选填，公斤）|Weight (optional, kg)')
  q('education','学历（选填）|Education (optional)')
  q('help','需要帮助吗？|Do you need help?','multi','none|不需要|No;interpret|口译|Interpreter;read|读写|Reading or writing')
  q('interpret','需要哪种语言的口译？|Which language for interpretation?')
  g('这次有什么变化？有变化请先告诉医护人员|What has changed? Tell staff promptly')
  q('began','这次头痛何时开始？|When did this attack begin?')
  q('timePeak','多久达到最痛？|Time to peak pain')
  const units = 's|秒|Seconds;m|分钟|Minutes;h|小时|Hours'
  q('peakUnit','到达高峰所用时间的单位|Unit for time to peak','single',units+';u|不清楚|Unsure')
  q('change','与以往比较|Compared with previous headaches','multi','first|初次|First;different|明显改变|Major change;worse|逐渐加重|Getting worse;usual|和往常一样|Usual;u|不清楚|Unsure')
  q('warnings','是否有以下情况？|Do any of these apply?','multi','fever|发热|Fever;injury|近期头伤|Recent head injury;preg|妊娠或产后|Pregnant or postpartum;cancer|肿瘤史|Cancer history;immune|免疫力低|Low immunity;eye|眼红眼痛|Painful red eye;anticoag|使用抗凝药|On anticoagulants;effort|咳嗽或运动诱发|Triggered by cough or exercise;posture|体位相关|Posture-related'+neither)
  q('allergy','有过药物过敏吗？|Any drug allergies?','single','n|无已知过敏|None known;y|有|Yes;u|不清楚|Unsure')
  q('allergyDetail','药名及反应，不确定也可描述|Drug and reaction, even if unsure','memo')
  q('conditions','其他疾病、近期换药（详见第 3 页）|Conditions or recent medicine changes (page 3)','memo')
  g('最困扰您的一种头痛|The headache that troubles you most')
  n('onsetAge','起病年龄（岁）|Age at onset (years)',0,130)
  q('family','家人也有头痛吗？|Headache in the family?','single',yn)
  q('patterns','还有其他类型的头痛吗？（第 4 页）|Other headache patterns? (page 4)','single',yn)
  q('duration','未有效缓解时痛多久？|Duration without effective relief')
  q('durationUnit','持续时间单位|Unit of duration','single',units+';d|天|Days;constant|持续|Constant;u|不清楚|Unsure')
  q('side','侧别|Side','multi','l|左|Left;r|右|Right;b|双侧|Both;alt|交替|Alternating;u|不清楚|Unsure')
  q('site','部位（亦可填第 13 页）|Location (also see page 13)')
  q('quality','痛起来是什么感觉？|What does it feel like?','multi','pulse|跳痛|Throbbing;press|发紧或压迫|Tight or pressing;shock|电击样|Electric shocks;other|其他|Other')
  q('qualityOther','其他感觉|Other sensations')
  n('usual','平时疼痛（0 无痛至 10 能想象的最痛）|Usual pain (0 none to 10 worst imaginable)')
  n('worst','最痛（0–10）|Worst pain (0–10)')
  q('activity','发作时的活动|Activity during attacks','multi','worse|活动加重|Worse on activity;avoid|避免活动|Avoid activity;restless|坐立不安|Restless'+neither)
  q('symptoms','伴随表现|Associated symptoms','multi','n|恶心|Nausea;v|呕吐|Vomiting;light|怕光|Light sensitivity;sound|怕声|Sound sensitivity'+neither)
  q('extra','其他表现|Other features','multi','sensory|视觉或感觉改变|Visual or sensory changes;eye|流泪或鼻塞|Tearing or blocked nose'+neither)
  q('triggers','常在何种情况下出现？|When does it tend to occur?')
  q('relief','怎样能缓解？|What brings relief?')
  g('就诊目标 · 接着填第 2 页|Your goals · Continue to page 2')
  q('priority','您最想恢复哪项活动？这次想解决什么？|What would you like to do again? What is your priority?','memo')
  q('baseline','目前能做多少？例如每周完整班次|How much now, e.g. full shifts per week?')
  page(2,'近三个月与用药|Three months and medicines',
    '填最近三个完整自然月，由早到近。没有填 0，不清楚写 U，估计加 ≈。同日两种药各计 1 天，总用药日只计 1 天。首诊填到这里即可。可带日记、药盒、药单和已有报告，无需为填表做检查。|Use the last three full calendar months, oldest first. Enter 0 for none, U if unsure and ≈ for estimates. Count each drug once a day and the date once overall. You can stop here for a first visit. Bring records or packs. No new tests are needed.')
  g('资料来源|Sources')
  q('source','依据|Based on','multi',source+';pack|药盒或处方|Pack or prescription;other|其他|Other')
  q('otherSource','其他依据|Other source')
  const months = ['较早|Earlier','中间|Middle','最近|Latest']
  months.forEach((title,i) => {
    const j=i+1
    g(title)
    q('month'+j,'年、月（YYYY-MM）|Month (YYYY-MM)')
    q('H'+j,'任何头痛的天数（含不同类型）|Days with any headache across all patterns')
    q('M'+j,'其中像自己偏头痛的天数|Days you think were migraine')
    q('A'+j,'用急性药物缓解头痛的天数|Days using acute headache relief')
    q('two'+j,'同日用了至少两种不同急性药的天数|Days using two or more different acute medicines')
  })
  for(let i=1;i<=4;i++) {
    g('临时缓解头痛的药 '+i+'|Acute medicine '+i)
    q('med'+i,'药名及每次用量|Name and dose')
    months.forEach((s,j)=>q('drug'+i+'m'+(j+1),s.split('|')[0]+'月份的用药天数|Days used · '+s.split('|')[1]+' month'))
  }
  for (const [key,zh,en] of [['H','头痛','Headache'],['M','偏头痛样头痛','Migraine-like headache'],['A','急性用药','Acute medicine use']]) {
    g(zh+'频率|'+en+' frequency')
    q(key+'Since','这种频率何时开始？|When did this pattern start?')
    q(key+'Long','是否超过 3 个月？|Over three months?','single',yn)
  }
  q('drugSince','如各药频率不同，分别写起始时间|When this pattern began for each medicine','memo')
  g('当前或曾经使用的预防治疗|Current or past prevention')
  q('prevention','是否用过？|Have you used preventive treatment?','multi','none|从未|Never;now|现用|Now;past|曾用|Past;u|不清楚|Unsure')
  q('preventionName','药名及用量|Name and dose')
  q('course','疗程|Duration')
  q('benefit','疗效、不适或停药原因|Effect, side effects or why stopped','memo')


page(3,'病史与用药核对|History and medicines','仅补充遗漏或变化。若突然剧烈头痛，或头痛伴新发无力、说话困难、视力丧失、意识异常或抽搐，即使好转也请立即寻求急诊帮助，不要等填完表。|Only gaps or changes. Get emergency help now for sudden severe headache or headache with new weakness, trouble speaking, loss of vision, confusion or a seizure, even if it improves. Do not wait to finish this form.');
g('可附清单并标注实际用量和改动。U 表示不清楚。|Attach a list with actual doses and changes. U means unsure.');
q('p3Date','日期|Date','date','');
q('p3Visit','就诊|Visit','single','first|首诊|First visit;follow|复诊|Follow-up');
q('p3Source','资料来源|Source','single','list|附清单|List attached;recall|仅凭回忆|Recall');
g('需要补充的病史|Relevant medical history');
q('p3History','需要补充的情况|History to add','multi','injury|头伤|Head injury;spinal|腰穿等|Spinal procedure;infection|感染|Infection;surgery|手术或住院|Surgery or admission;neuro|神经或血管疾病|Neurological or vascular disease;other|其他|Other;none|无补充|Nothing to add;u|不清楚|Unsure');
q('p3Other','其他病史|Other history','text','');
q('p3Family','情况与时间，家人有无类似症状？|What happened and when? Any similar symptoms in relatives?','memo','');
q('p3LastWell','就医后再记最后正常时间及恢复情况|Last well and recovery after urgent care','memo','');
g('药物过敏与其他不适|Allergies and other reactions');
q('p3Allergy','药物过敏|Drug allergy','single','p1|见第 1 页|See p. 1;none|无已知|None known;y|有|Yes;u|不清楚|Unsure');
q('p3AllergyDetails','如有或不确定，写药名、时间、症状和严重程度|If yes or unsure, give drug, timing, symptoms and severity.','memo','');
q('p3Reactions','其他用药不适及发生时间|Other unwanted effects and timing','memo','');
g('目前实际使用的药物。包括其他疾病用药、自购药、中草药、维生素和补充剂。可附清单。没有写“无”。|What you take now. Include other prescriptions, over-the-counter products, herbs, vitamins and supplements. Attach a list or write “none”.');
for(let i=1;i<=3;i++){
  q('p3Med'+i+'Name',i+' · 药名或产品名|'+i+' · Medicine or product','text','');
  q('p3Med'+i+'Use',i+' · 用途|'+i+' · What for','text','');
  q('p3Med'+i+'Dose',i+' · 每次用量、用法和频率|'+i+' · Amount, how taken and how often','text','');
}
g('曾试过的头痛治疗。可附旧记录，包括注射和非药物治疗。|Previous headache treatments. Include injections and non-drug care. You may bring past records.');
for(let i=1;i<=2;i++){
  q('p3Past'+i+'Name',i+' · 名称和用途|'+i+' · Name and purpose','text','');
  q('p3Past'+i+'Dose',i+' · 剂量、用了多久|'+i+' · Dose and duration','text','');
  q('p3Past'+i+'Outcome',i+' · 效果、不适或停用原因|'+i+' · Benefit, side effects or reason stopped','memo','');
}

page(4,'平时的头痛|Your usual headache pattern','每种头痛一张。只描述这一种头痛的典型情况。例如，左边跳痛和平时两边发紧可分开填。|One sheet per pattern. Use a separate sheet for each pattern, such as left-sided throbbing or tightness on both sides.');
g('这类头痛的代号|Pattern');
q('p4Pattern','这类头痛的代号|Pattern','single','A|A|A;B|B|B;other|其他|Other');
q('p4PatternOther','其他代号|Other pattern ID','text','');
q('p4Date','填写日期|Date','date','');
g('什么时候开始？有多频繁？|Onset and frequency');
q('p4First','第一次出现这种头痛是什么时候？约在|When did this pattern first occur? Around','text','');
q('p4FirstUnknown','首次出现时间是否记不清？|Unsure when it first occurred?','multi','u|记不清|Unsure');
q('p4Nonstop','起病后 24 小时内就持续痛且一直没停？|Did pain become nonstop within 24 h?', 'single',yn);
q('p4Gap','两次发作间不痛的时间通常多长？|How long are you pain-free between attacks?','text','');
q('p4GapUnit','间隔单位或一直痛|Interval unit or constant pain','single','h|小时|Hours;d|天|Days;constant|一直痛|Constant');
q('p4Duration','不用药或治疗无效时，一次通常痛多久？|How long without effective treatment?','text','');
q('p4DurationUnit','时长单位|Duration unit','single','s|秒|Seconds;min|分|Minutes;h|小时|Hours;d|天|Days');
q('p4Total','大约共发作几次？|How many attacks in total?','text','');
q('p4Most','一天最多几次？|Most attacks in one day?','text','');
q('p4Month','第 2 页最近完整月（年/月）|Last full month on page 2 (Y/M)','text','');
n('p4Days','这个月这种头痛有几天？|Days with this pain in that month?',0,31);
q('p4DaysUnknown','当月天数是否不清楚？|Unsure of the number of days?','multi','u|不清楚|Unsure');
g('哪里痛，怎样痛？可多选|Location and sensation. Tick all that apply.');
q('p4Side','侧别|Side','multi','left|左侧|Left;right|右侧|Right;both|双侧|Both;alternates|左右交替|Alternates;fixed|总在同一侧|Always the same side');
q('p4Site','部位|Location','multi','eye|眼周|Around eye;temple|太阳穴|Temple;forehead|前额|Forehead;back|后脑|Back of head;other|其他|Other');
q('p4SiteOther','其他部位|Other location','text','');
q('p4Feel','怎样痛？|Sensation','multi','throb|跳痛|Throbbing;tight|压迫或紧箍感|Pressure or tightness;shock|电击样|Electric shocks;other|其他|Other');
q('p4FeelOther','其他感觉|Other sensation','text','');
g('疼痛程度。0 无痛，10 能想象的最痛|Pain intensity. 0 no pain, 10 worst imaginable');
n('p4Usual','平时（0–10）|Usual (0–10)',0,10);
n('p4Worst','最重（0–10）|Worst (0–10)',0,10);
g('这种头痛发作时，您会怎样？每项选一个答案。Y 是，N 否，U 不清楚。|What usually happens during this headache? Choose one per item. Y yes, N no, U unsure.');
q('p4Movement','走路或上楼会更痛|Walking or stairs worsen pain','single',yn);
q('p4Avoid','怕更痛而避免活动|Avoid activity for fear of pain','single',yn);
q('p4Still','想躺着不动|Prefer to lie still','single',yn);
q('p4Restless','坐立不安或来回走|Feel restless or pace','single',yn);
q('p4Nausea','恶心|Feel sick to your stomach','single',yn);
q('p4Vomit','呕吐|Vomit','single',yn);
q('p4Smell','气味让人难受|Sensitive to smells','single',yn);
q('p4Scalp','轻触头皮就痛|Light touch hurts the scalp','single',yn);
q('p4Light','怕光|Light bothers you','single',yn);
q('p4Sound','怕声音|Sound bothers you','single',yn);
q('p4Circumstances','还有头晕、疲乏或难以集中注意力吗？这些症状或头痛通常在什么时间、什么情况下出现？如有视觉、感觉、眼鼻或面部症状，请加填第 7 页。|Any dizziness, fatigue or difficulty concentrating? When do symptoms or pain occur, and in what circumstances? For visual, sensory, eye, nose or face symptoms, see page 7.','memo','');

page(5,'一周头痛日记|Weekly headache diary','每天一行，包括无痛日。Y 有或是，N 无或否，U 不清楚，NA 不适用。忘了填就标 U，不要猜。峰值写当天最痛的程度，0 为无痛，10 为能想象的最痛。|One row per day. Include pain-free days. Y yes, N no, U unsure, NA not applicable. Mark forgotten entries U. Do not guess. Peak pain is the worst pain that day, from 0 (none) to 10 (worst imaginable).');
g('本周记录|This week');
q('weekFrom','本周首日|Week starting','date','');
q('p5Zone','当地时区或城市|Time zone or city','text','');
for(let i=1;i<=7;i++){
  const d='p5d'+i;
  g('第 '+i+' 天|Day '+i);
  q(d+'Date','日期|Date','date','');
  q(d+'H','头痛|Headache','single',yn);
  n(d+'N','峰值（0–10）|Peak pain (0–10)',0,10);
  q(d+'NU','峰值是否不清楚？|Unsure of peak pain?','multi','u|不清楚|Unsure');
  q(d+'F','今天头痛对活动影响最重时|How much did pain limit your main activity at its worst?','single','0|0 照常完成，没有因头痛增加困难|0 Completed as usual with no added difficulty;1|1 仍完成了计划，但更费力、花时更长或需要休息|1 Finished as planned with more effort, more time or extra breaks;2|2 明显减少或取消了部分活动，但仍做了一部分|2 Cut back or cancelled part of the plan but still did some of it;3|3 完全无法进行原定的主要活动|3 Could not do the main activity at all;na|NA 当天确实没有适用的活动|NA No task applied;u|U 不清楚|U Unsure');
  q(d+'A','今天是否用药缓解头痛？药名和时间记在第 6 页。|Acute medicine today? Log the name and time on page 6.','single',yn);
  q(d+'P','今天按预防方案做了吗？|Prevention plan today?','single','y|Y 全部完成|Y Complete;n|N 漏用或只完成一部分，请备注|N Missed or partial, please explain;na|NA 无安排|NA Not scheduled;u|U 不清楚|U Unsure');
  q(d+'Note','发作号、活动、变化及时间。新发作另编号，跨日仍用原编号。无痛时也请记下因怕再痛而取消的活动或异常症状。|Attack ID, activity, changes and time. Use a new ID per attack. Keep the same ID across midnight. Note unusual symptoms or fear-related avoidance on pain-free days.','memo','');
  q(d+'Factor','按约定，在有痛和无痛日都记录一项因素，如夜班有无、睡了几小时或第一杯咖啡时间。|If agreed, track one factor every day, even without pain, e.g. a night shift, hours slept or first coffee.','text','');
}
g('漏记或补记|Missed or late entries');
q('p5Missed','漏记或补记的日期和原因|Missed or late entries and reasons','memo','');

page(6,'这一次头痛与用药|One attack and its treatment','同一发作共用一张。跨日或追加用药仍用同一编号。记当地日期和时间。Y 是，N 否，U 不清楚，NA 不适用。|One sheet per attack. Use local time. Keep one ID overnight or for extra doses. Y yes, N no, U unsure, NA not applicable.');
g('发作与时间|Attack and timing');
q('attackId','发作号|Attack ID','text','');
q('p6Pattern','类型|Pattern','text','');
q('p6Zone','时区或城市|Zone or city','text','');
q('p6Start','开始日期和时间|Start date and time','text','');
q('p6PeakAt','最痛时刻（日期和时间）|Peak date and time','text','');
q('p6End','结束日期和时间|End date and time','text','');
q('p6EndStatus','如未填写结束时间|If no end time was entered','single','ongoing|仍在痛|Ongoing;u|不清楚|Unsure');
q('p6Where','哪里痛？|Where?','text','');
q('p6Feel','怎样痛？|What did it feel like?','text','');
n('p6Peak','最痛时（0 无痛，10 能想象的最痛）|Peak (0 no pain, 10 worst imaginable)',0,10);
g('伴随表现|Associated features');
q('p6Movement','活动加重|Worse with movement','single',yn);
q('p6Avoid','因痛避动|Avoided activity','single',yn);
q('p6Nausea','恶心|Nausea','single',yn);
q('p6Vomit','呕吐|Vomiting','single',yn);
q('p6Light','怕光|Sensitive to light','single',yn);
q('p6Sound','怕声音|Sensitive to sound','single',yn);
g('用药情况。未用药请跳至“恢复与不适”。|Medicine for this attack. If none, skip to Recovery.');
q('p6Med','用药情况|Medicine for this attack','single','n|未用药|No medicine;y|用药|Taken;u|不清楚|Unsure');
n('p6Before','首剂前疼痛（0–10）|Pain before first dose (0–10)',0,10);
q('p6Mbs','最困扰的伴随症状|Most bothersome symptom','text','');
q('p6MbsStatus','如没有或不清楚|If absent or unsure','single','none|没有其他症状|No other symptom;u|不清楚|Unsure');
g('因缓解不足另用的药请标“救援”。不够写可另附纸。不要为了等满 2 小时或填表而推迟治疗或就医。|Mark extra medicine for inadequate relief as “rescue”. Add a sheet if needed. Do not delay treatment or care to wait two hours or fill this in.');
for(let i=1;i<=3;i++){
  const zh=i===1?'首剂':'追加（第 '+i+' 剂）', en=['','First dose','2nd dose','3rd dose'][i];
  q('p6Dose'+i+'At',zh+' · 日期和时间|'+en+' · Date and time','text','');
  q('p6Dose'+i+'Name',zh+' · 药名、剂型、剂量及单位|'+en+' · Name, form, dose and unit','text','');
  q('p6Dose'+i+'How',zh+' · 用法及追加原因|'+en+' · How taken and why','text','');
}
g('从首剂开始计时，约 2 小时。首剂、复评和再痛请用 YYYY-MM-DD HH:mm 记录实际时间。|About 2 h after the first dose. Use YYYY-MM-DD HH:mm for the first dose, checks and return of pain.');
q('p6At2','实际复评日期和时间|Date and time checked','text','');
n('p6Pain2','疼痛（0–10）|Pain (0–10)',0,10);
q('p6Mbs2','上述伴随症状还在吗？|Symptom still present?','single',yna);
q('p6Rescue2','此前已用救援药？|Rescue before this check?','single',yna);
g('按约定在首剂后 24 和／或 48 小时填写。每行均从首剂算到该时点。若一直痛，“再痛”填 NA。|Use the agreed checks at 24 and/or 48 hours. Each covers the time since the first dose. If pain never stopped, enter NA for “came back”.');
for(const h of [24,48]){
  q('p6At'+h,h+' h · 实际时间|'+h+' h · Checked','text','');
  q('p6Stopped'+h,h+' h · 曾无痛？|'+h+' h · Pain stopped?','single',yna);
  q('p6Return'+h,h+' h · 再痛？|'+h+' h · Came back?','single',yna);
  q('p6Rescue'+h,h+' h · 救援？|'+h+' h · Rescue?','single',yna);
}
q('p6FreeAt','首次无痛的日期、时间|First pain-free date and time','text','');
q('p6ReturnAt','再痛的日期、时间|Pain return date and time','text','');
g('恢复与不适|Recovery and unwanted effects');
q('p6Recovery','何时恢复日常活动？|Back to usual activities at','text','');
q('p6RecoveryStatus','如尚未恢复或未受影响|If not yet recovered or unaffected','single','pending|尚未|Not yet;unaffected|未受影响|Unaffected');
q('p6Effects','不适及出现时间|Unwanted effects and onset','memo','');

page(7,'需要时补充|Additional details if relevant','只填适用部分。首次或突然出现肢体无力、说话困难、视力丧失等情况，请立即寻求急诊帮助，即使已经缓解。|Complete only the sections that apply. Seek emergency help for new or sudden weakness, speech difficulty or loss of vision, even if it has passed.');
g('短暂的视觉、感觉或说话变化|Temporary changes in vision, sensation or speech');
q('p7Date','日期|Date','date','');
q('p7AttackId','发作号|Attack ID','text','');
q('p7Start','头痛开始时间|Pain began at','text','');
q('p7NoPain','如没有头痛请勾选|Tick if there was no pain','multi','n|没头痛|No pain');
g('按出现顺序，每个症状写一行。用自己的话描述，例如闪光、看不见一块、针刺感、麻木或找不到词。|List symptoms in order, e.g. flashes, a blind spot, tingling, numbness or trouble finding words.');
for(let i=1;i<=3;i++){
  q('p7Sym'+i+'Side',i+' · 症状和侧别|'+i+' · Symptom and side','text','');
  q('p7Sym'+i+'Times',i+' · 开始和结束|'+i+' · Start and end','text','');
  q('p7Sym'+i+'Onset',i+' · 突发或渐进？扩展多久？|'+i+' · Sudden or gradual? How long did it spread?','text','');
  q('p7Sym'+i+'Gone',i+' · 完全消失？|'+i+' · Fully gone?','single',yn);
  q('p7Sym'+i+'Spread',i+' · 症状扩展用了几分钟？|'+i+' · Minutes to spread','text','');
}
q('p7Vision','视觉|Vision','single','one|单眼|One eye;both|双眼同侧|Same side in both eyes;other|其他|Other;u|不清楚|Unsure');
q('p7VisionOther','其他视觉变化|Other visual changes','text','');
q('p7Times','共几次？|How many times?','text','');
g('眼鼻变化和面部疼痛。勾选出现的情况，注明哪一边。如有短暂面痛，请写每次持续多久。|Eye and nose symptoms or facial pain. Tick what you noticed and state the side. For brief facial pains, record how long each one lasted.');
q('p7EyeNose','出现的情况|What you noticed','multi','red|眼红|Red eye;tears|流泪|Tears;swollen|眼皮肿|Lid swelling;droopy|眼皮下垂|Droopy lid;pupil|小瞳孔|Small pupil;nose|鼻塞或流涕|Blocked or runny nose;sweat|额头或脸出汗|Sweating on face or forehead;u|不清楚|Unsure');
q('p7Side','哪一边？|Side','text','');
q('p7Same','和头痛同一侧？|Same side as pain?','single',yn);
q('p7Face','面痛部位|Facial pain site','text','');
q('p7Duration','时长|Duration','text','');
q('p7Trigger','触发动作（如咀嚼）|Trigger (e.g. chewing)','text','');
g('月经与头痛日期。如适用，每次月经填一行。写出出血第一天及这段时间每次头痛的开始日期，包括经期以外的日期。没有头痛写 N，记不清写 U。|Period and headache dates. List bleeding onset and all headache start dates, even outside your period. One row per cycle. Write N for no headache and U if unsure.');
for(let i=1;i<=3;i++){
  q('p7Cycle'+i+'Start',i+' · 出血第一天|'+i+' · First day of bleeding','text','');
  q('p7Cycle'+i+'Attacks',i+' · 头痛开始日期或发作号（N / U）|'+i+' · Headache start dates or attack IDs (N / U)','text','');
  q('p7Cycle'+i+'Note',i+' · 备注或漏记|'+i+' · Notes or gaps','text','');
}

page(8,'单项治疗经过|One treatment at a time','按需补充。每种治疗或每次调整一张，包括已停止的治疗。有清单可引用。整段时间的变化只在第 14 页填一次。|Optional details. One sheet per treatment or change, including past care. Refer to existing lists. Give the overall update once on page 14.');
g('回顾时间|Period covered');
q('p8Date','填写日期|Date','date','');
q('p8From','从|From','date','');
q('p8To','至|To','date','');
g('这项治疗|Treatment details');
q('p8Type','治疗类别|Type of treatment','multi','acute|缓解|Acute;prevention|预防|Prevention;nondrug|非药物|Non-drug;u|不清楚|Unsure');
q('p8Status','使用情况|Treatment status','single','current|在用|Current;stopped|已停|Stopped;u|不清楚|Unsure');
q('p8Name','治疗名称和目的|Treatment and purpose','text','');
q('p8Plan','建议的用量、用法或时长|Planned dose, method or duration','memo','');
q('p8Actual','实际用量、用法、频率和时长|Actual dose, use, frequency, duration','memo','');
q('p8Changes','开始、改变或停止日期及原因|Start, change or stop dates and why','memo','');
q('p8Target','如有目标剂量，已按该剂量用了多久？|Time at target dose, if applicable','text','');
q('p8Source','依据|Source','multi','diary|日记|Diary;pack|药盒|Pack;rx|处方|Prescription;recall|回忆|Recall;other|其他|Other');
q('p8SourceOther','其他依据|Other source','text','');
q('p8OtherPain','这项治疗也用于其他疼痛吗？|Used for other pain?','single','n|否|No;y|是，请注明|Yes, specify;na|不适用|Not applicable');
q('p8OtherPainType','哪种疼痛？|Which other pain?','text','');
g('按计划执行时遇到的困难。如记得，请按天或按次填一行。不清楚写 U，无安排写 NA。不必计算比例。|Following the plan. If known, use one row for days or sessions. Enter U if unsure or NA if not planned. No percentages are needed.');
for(const [unit,zh] of [['Days','天'],['Sessions','次']]){
  for(const [key,label] of [['Planned','计划'],['Full','全部完成'],['Partial','部分完成'],['Missed','漏用'],['Unknown','不清楚']]){
    q('p8'+unit+key,zh+' · '+label+'|'+unit+' · '+key,'text','');
  }
}
q('p8Barriers','遇到的困难|Difficulties following the plan','multi','forgot|忘记|Forgot;cost|费用|Cost;unavailable|缺药|Unavailable;effects|不舒服|Side effects;other|其他|Other');
q('p8BarriersOther','其他困难|Other difficulties','text','');
q('p8Effects','不适表现、程度和时间|Symptoms, severity and timing','memo','');
g('这项治疗的效果|How this treatment worked for you');
q('p8Benefit','治疗后哪些好转了，哪些仍影响生活？|What improved and what still gets in the way?','memo','');
q('p8Onset','多久开始见效？效果能持续多久？|How soon did it help and for how long?','memo','');
q('p8Decision','谁决定调整或停止？当时有什么顾虑？|Who changed or stopped it, and why?','memo','');

page(9,'工作与生活习惯|Work and daily habits','按需或习惯改变时填写。请按过去 4 周的通常情况填写。没有写 0，不清楚写 U，不适用写 NA，不愿回答可跳过。|If needed or after a change. Think of the past 4 weeks. Use 0 for none, U if unsure and NA if not applicable. You may skip questions.');
g('填写信息|Entry details');
q('p9Date','日期|Date','date','');
q('p9Visit','填写场合|Visit','single','first|初次|First;follow|复诊|Follow-up');
q('p9Language','填写语言|Language','text','');
g('平时怎样工作和生活？|Usual routine');
q('p9Role','平时的工作和生活|Usual roles','multi','work|在职|Working;student|学习|Student;home|家务或照护|Home or care;retired|退休|Retired;other|其他|Other');
q('p9RoleOther','其他|Other role','text','');
q('p9Tasks','主要任务|Main tasks','text','');
q('p9Days','每周天数|Days/week','text','');
q('p9Hours','每天小时数|Hours/day','text','');
q('p9Shifts','班次|Shifts','multi','day|白班|Day;night|夜班|Night;rotating|轮班|Rotating;irregular|不固定|Irregular;none|无班次|No shifts');
q('p9Nights','近 4 周夜班数|Night shifts in 4 weeks','text','');
q('p9ShiftChange','近期班次变化及日期|Recent shift change and date','text','');
q('p9Exposures','工作或活动时经常遇到哪些情况？可多选。也请考虑学习、家务和照护。|What is common during work, study or care? Tick all that apply.','multi','screens|长时间看屏幕|Screens;posture|久坐或低头|Fixed posture;glare|强光|Glare;noise|噪声|Noise;odours|异味|Odours;heat|高温|Heat;effort|体力负荷|Heavy effort;stress|压力大|Stress;none|均无|None;other|其他|Other');
q('p9ExposuresOther','其他情况|Other circumstances','text','');
q('p9Meals','漏餐（平均天/周）|Skipped meals (average days/week)','text','');
q('p9Water','饮水偏少（平均天/周）|Drank less than usual (average days/week)','text','');
q('p9Exercise','运动（天/周）|Exercise (days/week)','text','');
q('p9Minutes','每次运动分钟数|Exercise (min/session)','text','');
q('p9Screen','屏幕时间（小时/天）|Screen time (h/day)','text','');
g('烟草和尼古丁|Tobacco and nicotine');
q('p9Tobacco','使用情况|Tobacco or nicotine use','single','never|从未|Never;former|已停|Former;some|偶尔|Some days;daily|每天|Daily');
q('p9Secondhand','二手烟暴露|Exposure to second-hand smoke','multi','y|二手烟|Second-hand smoke');
q('p9Product','种类|Product','text','');
q('p9Amount','使用日支数或用量|Amount on use days','text','');
q('p9Years','用了几年|Years of use','text','');
q('p9Quit','停用或改变时间|Quit or change date','text','');
q('p9SmokeDays','二手烟暴露（天/周）|Second-hand smoke (days/week)','text','');
g('饮酒和咖啡因。每种分开写，尽量写杯量或毫升。咖啡因还可来自茶、可乐、能量饮料和某些药物。|Alcohol and caffeine. List each source, including tea, cola, energy drinks and medicines. Give serving size or mL if known.');
for(const [key,zh,en] of [['Alcohol','酒类','Alcohol'],['Coffee','咖啡','Coffee'],['Other1','其他 1','Other 1'],['Other2','其他 2','Other 2']]){
  q('p9'+key+'Name',zh+' · 种类或名称|'+en+' · Type or name','text','');
  q('p9'+key+'Days',zh+' · 天/周|'+en+' · Days/week','text','');
  q('p9'+key+'Size',zh+' · 每次量、每天几次|'+en+' · Size and servings/day','text','');
  q('p9'+key+'Time',zh+' · 首末次时间|'+en+' · First and last use','text','');
}
q('p9Abv','酒精度（%）|ABV (%)','text','');
q('p9Largest','单次最多（mL）|Largest amount at once (mL)','text','');
q('p9Unsure','酒精度或单次最多量是否不清楚？|Unsure of ABV or largest amount?','multi','u|不清楚|Unsure');
q('p9Change','最近哪天有增减、停用或推迟？与头痛谁先出现？若选一项继续观察，请在第 5 页每天备注，包括没有变化的日子。|What changed, when and which came first? Track any agreed factor daily on page 5. Include days without a change.','memo','');

page(10,'既往颅脑影像|Previous head scans','按需或有新检查时填写。未做、仅预约或记不清可跳过本页，后续按需填写。无需为填表去做检查。不用自己看片。若检查较多可复印本页。如出现第 1 页所列急症，立即就医，不等报告。|If needed or after new scans. If none, only booked or unsure, skip this page. Other pages are optional. No scan is needed for this form. Do not interpret images yourself. Copy this page as needed. For emergencies on page 1, seek help immediately without waiting for the report.');
g('检查情况|Scan history');
q('p10Date','填写日期|Date','date','');
q('p10Had','做过头部或脑血管影像检查吗？|Have you had a head or brain vessel scan?','single','y|做过|Yes;n|没做过|No;scheduled|已预约待查|Scheduled only;u|不清楚|Unsure');
q('p10Types','做过哪些？可多选|Which tests have you had? Tick all that apply.','multi','ct|头颅 CT|Head CT;mri|头颅磁共振|Brain MRI;unknownType|不清楚类型|Type unknown;cta|动脉检查 CTA|Arteries CTA;mra|动脉检查 MRA|Arteries MRA;ctv|静脉检查 CTV|Veins CTV;mrv|静脉检查 MRV|Veins MRV;dsa|导管血管造影（DSA）|Catheter angiography (DSA);other|其他|Other');
q('p10Other','其他检查|Other scan','text','');
for(let i=1;i<=2;i++){
  const s='p10Scan'+i;
  g(i===1?'检查 1（最近一次）。每次检查写一栏，先写最近一次。可照抄报告的“结论”或“印象”，也可带报告复诊。|Scan 1 (most recent). Use one section per examination, latest first. Copy the report impression or bring the report to your visit.':'检查 2|Scan 2');
  q(s+'Name','检查名称及日期|Test and date','text','');
  q(s+'Where','检查机构及原因|Where and why','text','');
  q(s+'Contrast','是否注射造影剂|Contrast given?','single',yn);
  q(s+'Timing','相对本次头痛变化|Timing vs change','single','before|变化前|Before;after|之后|After;u|不清楚|Unsure;na|不适用|Not applicable');
  q(s+'Records','可提供哪些资料|Available records','multi','report|报告|Report;images|图像|Images;recall|仅记得口述|Recall only;pending|待出报告|Pending;u|不清楚|Unsure');
  q(s+'Impression','报告结论或记忆|Report impression or recollection','memo','');
  q(s+'Advice','当时的复查建议|Follow-up advice','memo','');
}
g('检查后的变化|Changes since the scans');
q('p10Change','检查后有新症状或明显变化吗？从何时开始？|Any new or different symptoms since then? When?','memo','');

  function baseline() {
    g('本次填写|About this entry')
    q('visit','阶段|Visit','single',visit)
    q('langUsed','填写语言|Language used','single','zh|中文|Chinese;en|英文|English')
  }
  page(11,'睡眠基线与复查|Sleep at baseline and follow-up',
    '过去 1 个月。只计实际睡着的时间。夜班后可填白天的主要睡眠，请注明跨日。无人观察时如不确定请选“不清楚”。|Past month. Exclude time awake. Include daytime sleep after night shifts and note date changes. If nobody could tell you, choose unsure.')
  baseline()
  const missing = ';u|不清楚|Unsure;na|不适用|Not applicable'
  g('睡眠状况两问 · 改编自 Espie 等 SCI-02，调整中英文与版式，仅供非商业审阅。© Sleepio Ltd. CC BY-NC 4.0|Sleep questions adapted from Espie et al., SCI-02. Wording and layout changed for noncommercial review. © Sleepio Ltd. CC BY-NC 4.0')
  q('S1','S1 睡不好让您有多困扰？|S1 How troubling was poor sleep?','single','4|没有|Not at all;3|轻微|A little;2|有些|Somewhat;1|很大|Much;0|极大|Very much'+missing)
  q('S2','S2 每周有几晚睡眠有问题？|S2 Nights with sleep problems per week?','single','4|0–1 晚|0–1;3|2 晚|2;2|3 晚|3;1|4 晚|4;0|5–7 晚|5–7'+missing)
  for(const [key,title] of [['work','工作或学习日|Work or study day'],['off','休息日|Day off'],['shift','夜班后|After a night shift']]) {
    g(title)
    q(key+'Sleep','入睡时间|Fell asleep')
    q(key+'Wake','醒来时间|Woke up')
    q(key+'Hours','实际睡眠时长（小时）|Hours asleep')
  }
  g('睡眠和头痛的关系|Sleep and headache timing')
  q('latency','入睡需几分钟？|Minutes to fall asleep')
  q('awakenings','醒来次数|Number of awakenings')
  q('sleepCourse','问题持续了多久？|How long have you had this problem?')
  for (const [key,label] of [
    ['snore','很响的鼾声|Loud snoring'],['pauses','被发现睡眠中呼吸暂停|Observed breathing pauses'],
    ['gasp','睡着后憋醒或喘醒|Waking up gasping'],['sleepy','白天易打瞌睡|Sleepy during the day'],
    ['painWakes','被头痛痛醒|Woken by headache'],['wakePain','睡醒时已头痛|Headache on waking'],
    ['insomnia','入睡困难或醒后难再睡|Trouble falling or staying asleep'],['early','醒得比预期早|Waking earlier than planned']
  ]) q(key,label,'single',yn)
  q('sleepDays','睡眠影响白天活动的天数（0–31 或 U）|Days with daytime difficulties from poor sleep (0–31 or U)')
  q('sleepTest','做过睡眠监测吗？|Sleep study?','single',yn)
  q('sleepResult','日期及已知结果|Date and known result')
  q('sleepOther','分段睡眠、助眠药、呼吸机或变化等|Split sleep, sleep aids, breathing devices or changes','memo')
  page(12,'焦虑、抑郁与情绪|Anxiety, depression and mood',
    '过去两周，包括无头痛日。请在私密环境中填写，可跳过不愿回答的问题。若有自伤或轻生念头，请尽快向医护人员说明。若现在无法保证自己安全，请立刻联系当地急救服务或前往急诊，不要等待表格被查看。|Past two weeks, including pain-free days. Complete in private if possible. You may skip questions. Tell a clinician promptly about thoughts of self-harm or suicide. If you cannot stay safe, contact local emergency services or go to an emergency department now. Do not wait for this form to be read.')
  baseline()
  const freq = '0|完全没有|Not at all;1|有几天|Several days;2|超过一半|More than half the days;3|几乎每天|Nearly every day'
  g('过去两周，以下问题有多常困扰您？|How often were you bothered in the past two weeks?')
  q('A1','A1 感觉紧张、焦虑或急切|A1 Feeling nervous, anxious or on edge','single',freq)
  q('A2','A2 不能够停止或控制担忧|A2 Not being able to stop or control worrying','single',freq)
  q('D1','D1 做事时提不起劲或没有兴趣|D1 Little interest or pleasure in doing things','single',freq)
  q('D2','D2 感到心情低落、沮丧或绝望|D2 Feeling down, depressed or hopeless','single',freq)
  const credit='GAD-2 / PHQ-2 · R. L. Spitzer, J. B. W. Williams, K. Kroenke et al. Educational grant from Pfizer Inc.'
  g(credit+' · 以下不计分|'+credit+' · The following items are not scored')
  q('mood','情绪与日常生活|Mood in everyday life','multi','steady|平稳|Steady;irritable|易怒|Irritable;variable|情绪起伏|Ups and downs;fear|担心再痛|Fear of another attack;low|情绪低落|Low mood;other|其他|Other;u|不清楚|Unsure')
  q('otherMood','其他感受|Other feelings')
  q('moodWhen','情绪困扰多在何时？|When do these concerns arise?','multi','before|痛前|Before pain;during|痛时|During pain;after|痛后|After pain;free|无痛日|Pain-free days;none|没有困扰|None;pattern|看不出规律|No pattern;u|不清楚|Unsure')
  q('moodImpact','给工作、学习、家庭照护或与人相处带来多少困难？|How hard was it to work, study, care for others or get along with people?','single','none|没有|None;some|有些|Some;lot|很大|A lot;extreme|极大|Extreme;na|不适用|Not applicable')
  q('support','最受影响的一件事或希望获得的帮助|What was hardest, or what help would you like?','memo')
  q('moodHistory','以往经历、治疗或近期变化（选填）|Optional history, support, treatment or recent changes','memo')
  page(13,'头痛部位与扩散|Pain location and spread',
    '每种头痛分别记录，以您自己的左右为准。先选疼痛区域，再按先后顺序写明部位。没有扩散请写“无”。|Use a separate entry for each pattern. Use your own left and right. Select painful areas and describe them in order. Write “none” if pain does not spread.')
  g('这一种头痛|This pattern')
  q('mapPattern','头痛类型|Pattern','single','a|A|A;b|B|B;other|其他|Other')
  q('mapOther','其他类型|Other pattern')
  q('attackId','发作编号（可与第 6 页对应）|Attack ID (as on page 6)')
  q('usualSide','通常在哪一侧？|Which side is typical?','single','l|固定左|Always left;r|固定右|Always right;alt|交替|Alternates;b|双侧|Both;other|其他|Other;u|不清楚|Unsure')
  q('otherSide','其他侧别|Other side')
  q('regions','疼痛区域（可多选）|Painful areas (select all that apply)','multi','top|头顶|Crown;fore|前额|Forehead;tem|太阳穴|Temple;eye|眼周或眼后|Around or behind eye;nose|鼻根或鼻部|Nose or bridge;cheek|面颊|Cheek;jaw|下颌|Jaw;ear|耳周|Around ear;side|头侧上方|Upper side of head;occ|后脑|Back of head;neck|颈部|Neck;mid|正中|Midline;all|整个头部|Whole head;other|其他部位|Other area;u|部位不清楚|Unsure where')
  q('siteText','部位补充描述|Additional location details','memo')
  for (const [key,title] of [['first','先痛|Starts at'],['then','接着|Then'],['next','再到|Next'],['other','其他疼痛区|Other painful areas']]) {
    g(title)
    q(key+'SideMap','侧别|Side','single','l|左|Left;r|右|Right;b|双侧|Both;m|正中|Midline;u|不清楚|Unsure')
    q(key+'Location','部位或描述|Location or description')
  }
  g('与以前相比|Since earlier attacks')
  q('mapChanges','有变化吗？|Has this changed?','memo')
  page(14,'复诊变化单|Follow-up update',
    '无需重填初诊表。未用预防治疗也可填。有新变化请先告诉医护人员。附日记时可留空合计栏。回忆天数请标 ≈，没有填 0，不清楚写 U，不适用写 NA。|No repeat intake. Complete even without a preventive plan. Tell staff about changes promptly. Leave totals blank for diary review if applicable. Mark estimates ≈, none 0, unsure U and not applicable NA.')
  g('上次就诊后|Since your last visit')
  q('previousVisit','上次就诊日期|Previous visit','date')
  q('respondent','填写人|Completed by','single','self|本人|Self;assisted|协助|With help;proxy|代填|Proxy')
  q('changes','有什么新情况？|What has changed?','multi','new|新的或明显不同的头痛|New or different pain;symptom|新症状|New symptoms;worse|头痛加重|Worse headaches;med|用药改变|Medicine change;allergy|新过敏或不适|New allergy or side effect;test|新检查|New test;er|急诊或住院|Emergency visit or admission;other|其他|Other'+neither)
  q('since','有什么变化、何时开始？|What changed and when?','memo')
  g('约定时段（通常 28 个完整日，含首尾）· 同日每项只计一次|Agreed period (usually 28 full days, inclusive) · Count each day once per measure')
  q('from','从|From','date')
  q('to','至|To','date')
  q('basis','依据（“附日记”仅作标记，需自行出示）|Source (show your diary separately if selected)','multi','diary|附日记|Diary to show;calendar|参考日历|Calendar;recall|回忆|Recall;u|无法估计|Cannot estimate')
  q('headDays','头痛天数|Headache days')
  q('acuteDays','用药缓解头痛的天数|Days using acute relief')
  q('lostDays','因头痛主要活动明显缩减或无法完成的天数|Days with major cutbacks or loss of your main activity due to pain')
  q('missingDays','日记未填天数（未用日记写 NA，漏记不等于无痛）|Days missing from diary (NA if no diary, missing days are unknown)')
  g('目标与治疗|Goals and treatment')
  q('overall','与上次相比|Overall since last visit','single','better|好转|Better;same|相近|Similar;worse|变差|Worse;u|难比较|Unsure')
  q('goal','上次想恢复哪项活动？现在怎样？|Which activity mattered? How is it going?','memo')
  q('unit','单位（如班次/周，不适用写 NA）|Unit (e.g. shifts/week or NA)')
  q('before','以前|Before')
  q('now','现在|Now')
  q('barriers','什么有帮助？还有什么困难或不适？|What helped? Any barriers or side effects?','memo')
  q('focus','今天最想讨论的一件事|What is the one thing you would like to discuss today?','memo')
  return out
}



// Calendar dates have no time or timezone. Do not let DST change the length of a window.
const oneday05 = 86400000
function stamp05(s) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(s)) return NaN
  const ms = Date.parse(s+'T00:00:00Z')
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === s ? ms : NaN
}
function days05(from,to) { return (stamp05(to)-stamp05(from))/oneday05 + 1 }
function blank05(v) { return v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length) }
function dayCount05(v) {
  if (blank05(v) || /^(U|NA)$/i.test(String(v).trim())) return NaN
  return /^(?:≈|~)?\s*\d{1,7}$/.test(String(v).trim()) ? Number(String(v).trim().replace(/^[≈~]/,'')) : Infinity
}
function checkPage(pageNumber,a={}) {
  const id=Number(pageNumber), p=getPages()[id-1]
  if(!p || !a || typeof a !== 'object' || Array.isArray(a)) return 'page'
  for(const f of p.fields){
    const v=a[f.key]
    if(v == null || v === '') continue
    if(f.type==='multi'){
      if(!Array.isArray(v) || new Set(v).size!==v.length || v.some(x=>!f.options.some(o=>o.value===x))) return f.key
      if(v.length>1 && v.some(x=>['none','na','u'].includes(x))) return f.key
    } else {
      if(typeof v!=='string' && !(f.type==='number' && typeof v==='number')) return f.key
      if(String(v).length>(f.type==='memo'?2000:240)) return f.key
      if(f.type==='single' && !f.options.some(o=>o.value===v)) return f.key
      if(f.type==='date' && !Number.isFinite(stamp05(v))) return f.key
      if(f.type==='number' && (!/^\d+$/.test(String(v)) || Number(v)<f.min || Number(v)>f.max)) return f.key
    }
  }
  if(id===1){
    if(+a.onsetAge>+a.age && !blank05(a.age)) return 'onsetAge'
    if(+a.usual>+a.worst && !blank05(a.worst)) return 'worst'
    if((a.change||[]).includes('usual') && a.change.length>1) return 'change'
  }
  if(id===2){
    let offset
    for(let i=1;i<=3;i++){
      const m=a['month'+i]
      let max=31
      if(!blank05(m)){
        if(!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m)) return 'month'+i
        const [y,mo]=m.split('-').map(Number)
        const current=y*12+mo-i
        if(offset!==undefined && current!==offset) return 'month'+i
        offset=current
        max=new Date(Date.UTC(y,mo,0)).getUTCDate()
      }
      for(const k of ['H'+i,'M'+i,'A'+i,'two'+i,...[1,2,3,4].map(j=>'drug'+j+'m'+i)]){
        if(dayCount05(a[k])>max) return k
      }
      if(dayCount05(a['M'+i])>dayCount05(a['H'+i])) return 'M'+i
      if(dayCount05(a['two'+i])>dayCount05(a['A'+i])) return 'two'+i
      for(let j=1;j<=4;j++) if(dayCount05(a['drug'+j+'m'+i])>dayCount05(a['A'+i])) return 'drug'+j+'m'+i
    }
  }
  if(id===4){
    if(!blank05(a.p4Days) && !blank05(a.p4DaysUnknown)) return 'p4DaysUnknown'
    if(!blank05(a.p4First) && !blank05(a.p4FirstUnknown)) return 'p4FirstUnknown'
    if(!blank05(a.p4Worst) && +a.p4Usual>+a.p4Worst) return 'p4Worst'
  }
  if(id===5){
    let first=stamp05(a.weekFrom)
    for(let i=1;i<=7;i++){
      const k='p5d'+i, date=a[k+'Date'], peak=a[k+'N']
      if(date){
        const start=stamp05(date)-(i-1)*oneday05
        if(Number.isFinite(first) && start!==first) return k+'Date'
        first=start
      }
      if(!blank05(peak) && ((a[k+'NU']||[]).length || (a[k+'H']==='n' && +peak>0) || (a[k+'H']==='y' && +peak===0))) return k+'N'
      if(a[k+'H']==='n' && +a[k+'F']>0)return k+'F'
    }
  }
  if(id===6){
    if(a.p6MbsStatus && !blank05(a.p6Mbs)) return 'p6MbsStatus'
    if(a.p6EndStatus && !blank05(a.p6End))return 'p6EndStatus'
    if(a.p6RecoveryStatus && !blank05(a.p6Recovery))return 'p6RecoveryStatus'
    if(!blank05(a.p6Peak) && (+a.p6Before>+a.p6Peak || +a.p6Pain2>+a.p6Peak))return 'p6Peak'
    if(a.p6Med==='n' && Object.keys(a).some(k=>/^p6(Dose|At\d|Pain2|Mbs2|Before|Rescue|Stopped|Return\d)/.test(k) && !blank05(a[k]) && a[k]!=='na')) return 'p6Med'
    for(const h of [24,48]) {
      if(a['p6Stopped'+h]==='n' && ['y','n'].includes(a['p6Return'+h]))return 'p6Return'+h
      if(a.p6Rescue2==='y' && a['p6Rescue'+h]==='n') return 'p6Rescue'+h
    }
    for(const key of ['p6Stopped','p6Return','p6Rescue']) if(a[key+'24']==='y' && a[key+'48']==='n')return key+'48'
  }
  if(id===7 && !blank05(a.p7NoPain) && !blank05(a.p7Start))return 'p7NoPain'
  if(id===8){
    const len=days05(a.p8From,a.p8To)
    if(len<1) return 'p8To'
    for(const u of ['p8Days','p8Sessions']){
      const plan=dayCount05(a[u+'Planned'])
      if(plan===Infinity || (u==='p8Days' && plan>len)) return u+'Planned'
      let sum=0, complete=true
      for(const k of ['Full','Partial','Missed','Unknown']){
        const v=dayCount05(a[u+k])
        if(v===Infinity) return u+k
        if(Number.isFinite(v))sum+=v
        else complete=false
        if(sum>plan || (u==='p8Days' && sum>len))return u+k
      }
      if(complete && Number.isFinite(plan) && sum!==plan)return u+'Planned'
    }
  }
  if(id===9){
    const perWeek=['p9Days','p9Meals','p9Water','p9Exercise','p9SmokeDays','p9AlcoholDays','p9CoffeeDays','p9Other1Days','p9Other2Days']
    for(const [k,limit] of [...perWeek.map(key=>[key,7]),['p9Hours',24],['p9Abv',100]]){
      const str=String(a[k]||'').trim().replace(/^[~≈]/,'').replace(/%$/,'')
      if(str && Number.isFinite(+str) && (+str<0 || +str>limit))return k
    }
  }
  if(id===10){
    if(['n','scheduled'].includes(a.p10Had) && !blank05(a.p10Types))return 'p10Types'
    for(const key of ['p10Scan1Records','p10Scan2Records']){
      const v=a[key]||[]
      if(v.length>1 && v.includes('recall'))return key
    }
  }
  if(id===11 && dayCount05(a.sleepDays)>31) return 'sleepDays'
  if(id===14){
    const len=days05(a.from,a.to)
    if(len<1)return 'to'
    for(const k of ['headDays','acuteDays','lostDays','missingDays']) if(dayCount05(a[k])>(len || 3660000)) return k
    if(dayCount05(a.lostDays)>dayCount05(a.headDays)) return 'lostDays'
  }
  return ''
}

function evidence05(rows,total,lang) {
  const en=lang==='en'
  return ['headache','acute'].map((key,index)=>{
    const yes=rows.filter(d=>d[key]==='yes').length
    const known=yes+rows.filter(d=>d[key]==='no').length
    const missing=total-known
    const name=(en?['Headache','Acute medicine']:['头痛','急性用药'])[index]
    const ratio=known?yes+' / '+known:'—'
    const coverage=(100*known/total).toFixed(1)+'%'
    return en ? name+' · '+ratio+' (positive / known days) · coverage '+coverage+' · '+missing+' unknown · possible total '+yes+'–'+(yes+missing)
      : name+' · '+ratio+'（有 / 已知日）· 覆盖率 '+coverage+' · '+missing+' 天不明 · 全期可能有 '+yes+'–'+(yes+missing)+' 天'
  })
}
function diaryEvidence(vault,from,to,lang='zh'){
  const total=days05(from,to)
  if(!Number.isFinite(total) || total<=0 || !vault || !Array.isArray(vault.days)) return []
  const byDate = new Map()
  for(const day of vault.days){
    if(!day || !Number.isFinite(stamp05(day.date)) || day.date<from || day.date>to) continue
    // Unexpected duplicate dates cannot be resolved silently, leave them unknown.
    byDate.set(day.date,byDate.has(day.date)?{}:day)
  }
  return [(lang==='en'?'Daily self-reports only · check complete dates, gaps and treatments separately. ':'仅对照日记中的每日自报，完整日期、漏记和用药明细需另核。')+from+' → '+to,
    ...evidence05(Array.from(byDate.values()),total,lang)]
}

function summarizePage(pageNumber,a={},lang='zh'){
  const id=Number(pageNumber), en=lang==='en', lines=[]
  const say=(zh,eng)=>lines.push(en?eng:zh)
  if(checkPage(id,a))return [en?'Check the highlighted answer before interpreting this page.':'请先核对有误的字段，暂不计算。']
  if(id===1 && ((a.change||[]).some(x=>['first','worse','different'].includes(x)) || (a.warnings||[]).some(x=>x!=='none')) || id===14 && (a.changes||[]).some(x=>x!=='none')){
    say('请先向医护人员说明新变化、发生时间或不确定的情况。','Tell staff promptly about changes, their timing or anything you are unsure of.')
  }
  if(id===2) say('按自然月分别核对。单药日数可以重叠，不相加。偏头痛样日为本人判断。','Review each calendar month separately. Drug days can overlap. Do not add them. Migraine-like days are self-reported.')
  if(id===5){
    const days=[]
    const counts=[0,0,0,0]
    let na=0,unknown=0,skipped=0
    const flag=x=>x==='y'?'yes':x==='n'?'no':'unknown'
    for(let i=1;i<=7;i++){
      const k='p5d'+i, f=a[k+'F']
      days.push({headache:flag(a[k+'H']),acute:flag(a[k+'A'])})
      if(f==='na') na++
      else if(f==='u') unknown++
      else if(blank05(f)) skipped++
      else counts[+f]++
    }
    lines.push(...evidence05(days,7,lang))
    const peaks=days.map((d,i)=>d.headache==='yes'?Number(a['p5d'+(i+1)+'N']):NaN).filter(v=>v>0)
    const h=days.filter(d=>d.headache==='yes').length
    const avg=peaks.length?(peaks.reduce((v,x)=>v+x,0)/peaks.length).toFixed(1):'—'
    const n=h?peaks.length+' / '+h:'—'
    say('有痛日平均峰值 '+avg+' · 已评分 / 有痛日 '+n,'Mean peak on headache days '+avg+' · Rated / headache days '+n)
    const rated=7-na-unknown-skipped, ratio=(counts[2]+counts[3])+' / '+rated
    lines.push((en?'Activity levels 0/1/2/3 (days) · ':'活动 0/1/2/3 级（天）· ')+counts.join(' / ')+' · U '+unknown+' · NA '+na+(en?' · blank ':' · 未填 ')+skipped)
    lines.push((en?'Levels 2–3 / rated days · ':'2–3 级 / 可评日 · ')+(rated?ratio:'—'))
  }
  if(id===6) attack05(a,say)
  if(id===8){
    for(const [key,zh,eng] of [['p8Days','天','Days'],['p8Sessions','次','Sessions']]){
      const [plan,full,partial,missed,unknown]=['Planned','Full','Partial','Missed','Unknown'].map(k=>dayCount05(a[key+k]))
      if(![plan,full,partial,missed,unknown].every(Number.isFinite)||plan===0)continue
      const ratio=plan>unknown?full+' / '+(plan-unknown):'—'
      say(zh+' · 全部完成 / 已知应执行 '+ratio+' · 计划 '+plan+' · 部分 '+partial+' · 未知 '+unknown,eng+' · Full / known scheduled '+ratio+' · Planned '+plan+' · Partial '+partial+' · Unknown '+unknown)
    }
  }
  if(id===11 || id===12){
    const pair=(prefix,name,max)=>{
      const values=[a[prefix+'1'],a[prefix+'2']]
      if(!values.every(v=>/^[0-4]$/.test(v))) {
        lines.push(name+(en?' · incomplete, no score':' · 答案不完整，未计分'))
        return
      }
      const sum=Number(values[0])+Number(values[1])
      lines.push(name+' · '+values.join(' + ')+' = '+sum+' / '+max)
      if(max===6 && sum>=3) say(name+' 建议进一步面谈，不能据此确诊。',name+' suggests further discussion with a clinician. This is not a diagnosis.')
    }
    if(id===11){
      pair('S',en?'Adapted SCI-02':'改编 SCI-02',8)
      say('分高表示睡眠状况较好。本稿不设统一界值。','Higher scores indicate better sleep. This draft uses no universal cut-off.')
    }else{
      pair('A','GAD-2',6)
      pair('D','PHQ-2',6)
      say('两组分别计分。即使分低，生活受影响或有安全顾虑也请告诉医护人员。','The scores are separate. Discuss impairment or safety concerns even with low scores.')
    }
  }
  if(id===14) {
    const len=days05(a.from,a.to)
    if(len>0) say('含首尾 '+len+' 天。只比较资料可比的时段，不外推。','Inclusive period of '+len+' days. Compare like periods only. Do not extrapolate.')
    say('回忆的活动受限天数另列，不替代逐日 2–3 级。','Recalled activity loss is separate from daily levels 2–3.')
  }
  return lines
}

// An off-time observation is evidence for review, not a substitute for the target time.
// Only exact local timestamps with explicit, matching elapsed times qualify here.
function attack05(a,say){
  if(a.p6Med!=='y'){
    if(a.p6Med==='n')say('未用药，用药后结局不适用。','No medicine taken. Post-dose outcomes do not apply.')
    return
  }
  if(!(Number(a.p6Peak)>0 || Number(a.p6Before)>0 || Number(a.p6Pain2)>0)){
    say('未确认有头痛，暂不评定用药后结局。','Headache not confirmed. Post-dose outcomes are not assessed.')
    return
  }
  const parse=v=>{
    const m=/^(\d{4}-\d{2}-\d{2})[ T]([01]\d|2[0-3]):([0-5]\d)$/.exec(v)
    return m?stamp05(m[1])+(+m[2]*60 + +m[3])*60000:NaN
  }
  const exact=h=>parse(a['p6At'+h])-parse(a.p6Dose1At)===h*3600000
  const at2=exact(2), rescue=a.p6Rescue2
  const pain=!at2?'U':rescue==='y'||+a.p6Pain2>0?'N':!blank05(a.p6Pain2)&&+a.p6Pain2===0&&rescue==='n'?'Y':'U'
  const symptom=a.p6MbsStatus==='none'?'NA':!at2||blank05(a.p6Mbs)?'U':rescue==='y'||a.p6Mbs2==='y'?'N':rescue==='n'&&a.p6Mbs2==='n'?'Y':'U'
  say('首剂后 2 小时无痛且未救援 '+pain+' · 最困扰症状消失且未救援 '+symptom,
    '2 h pain-free without rescue '+pain+' · Most bothersome symptom resolved without rescue '+symptom)
  for(const h of [24,48]){
    const stopped=a['p6Stopped'+h], again=a['p6Return'+h], extra=a['p6Rescue'+h]
    const returned=parse(a.p6ReturnAt)
    const early=returned<=parse(a.p6At2)
    const within=returned>parse(a.p6At2) && returned<=parse(a['p6At'+h])
    const valid=exact(h) && stopped!=='n' && !early && (again!=='y' || within) && !(within && again==='n')
    const sustained=pain==='N'?'N':pain!=='Y'||!valid?'U':again==='y'||extra==='y'?'N':again==='n'&&extra==='n'&&stopped==='y'?'Y':'U'
    const relapse=pain==='N'?'NA':pain!=='Y'||!valid?'U':again==='y'?'Y':again==='n'?'N':'U'
    say(h+' 小时持续无痛 '+sustained+' · 复发 '+relapse,h+' h sustained freedom '+sustained+' · Relapse '+relapse)
  }
  say('Y 是，N 否，U 待核，NA 不适用。仅按同一当地时间的准确时点试算（YYYY-MM-DD HH:mm）。再痛需核对时间。跨时区、夏令时、偏离时点及矛盾记录请人工核对。','Y yes, N no, U pending review, NA not applicable. Use exact local times (YYYY-MM-DD HH:mm), including the time of any return of pain. Check clock changes, off-time and conflicting entries manually.')
}


export {getPages, getSafety, checkPage, summarizePage, diaryEvidence}
