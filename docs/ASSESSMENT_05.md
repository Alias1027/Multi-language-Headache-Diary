# 综合评估 0.5 接入说明 / Assessment 0.5 implementation notes

2026-12-29 · 研究试填 · 供导师审阅 / Research preview for supervisor review

本次依据 2026-12-22《头痛临床评估与评分手册》0.5（44 页）、《头痛评估量表》0.5（成人自填，14 页）及配套离线部位图。保留正式送审文件。表号与量表原页对应，首诊按需填 1、2，复诊从 14 开始，其余可单独重复填写。每张表各自保存，有独立日期。请用合成案例试填。旧日记可继续使用，未完成本表不影响日记保存。入口有八种界面语言，题目和计分解读采用中、英两个审阅版本。自填文字保留原文。

The Web/PWA implementation follows the 14 adult patient pages, companion location map and 44-page review manual dated 22 December 2026. Start with pages 1 and 2 for intake or 14 for follow-up. Repeat other pages when relevant. Each entry has its own date. Use synthetic examples. Routine diary entries remain independent. The eight interface languages lead to the Chinese or English review form. Free text is not translated.

## 逐页核对 / Page crosswalk

| 页 / Page | 录入内容 / What is recorded | 核对重点 / Review |
| --- | --- | --- |
| 1 | 首诊、变化、风险、药物过敏、主要头痛、活动目标 / Intake, changes, warnings, allergy, main pattern, goals | 有紧急情况不等填完表。保留不确定信息 / Seek urgent help when indicated. Retain uncertainty. |
| 2 | 三个完整自然月、四行急性药、预防治疗 / Three calendar months, acute drugs, prevention | 最早到最近，单药日重叠不相加。偏头痛样日为自报 / Oldest first. Do not sum overlapping drug days. Migraine-like days are self-reported. |
| 3 | 疾病史、过敏及反应、药单、既往治疗 / History, allergy, medicines, previous care | 过敏和其他不适分别复核 / Verify allergies separately. |
| 4 | 每种头痛的起病、频次和特征 / Onset, frequency and features per pattern | 不同类型分开记录 / Separate records per pattern. |
| 5 | 七个当地日的有无头痛、峰值、功能、急性药、预防执行及观察因素 / Seven local days, pain, function, acute use, prevention, context | 相同一天不重复。0–3 级分列，不把等级相加 / Count distinct days. Keep levels separate. |
| 6 | 一次发作及首剂、追加、救援、复评、恢复和不适 / One attack, doses, rescue, outcomes and recovery | 2、24、48 小时均从首剂起。跨日仍用原发作号 / All checks start at first dose. Retain the attack ID across midnight. |
| 7 | 视觉、感觉、语言及眼鼻等表现与时间 / Visual, sensory, language, eye and nose symptoms and timing | 保留无头痛表现，人工核实 / Review symptoms even without pain. |
| 8 | 实际治疗、变化、执行困难、疗效和不适 / Actual care, adherence, changes, benefit and tolerability | 天与次分开，部分完成单列 / Separate days, sessions and partial use. |
| 9 | 工作、轮班、饮食、运动、烟酒及各类咖啡因来源 / Work, shifts, diet, exercise, nicotine, alcohol and caffeine | 记时间顺序，不推断因果 / Record timing without inferring cause. |
| 10 | CT、MRI、血管影像等既往检查及资料来源 / Prior scans, vascular imaging and sources | 按报告或回忆记录，不开检查、不判读影像 / History only. No test orders or image interpretation. |
| 11 | 一个月睡眠、班次、呼吸和头痛时间关系 / One month of sleep, shifts, breathing and headache timing | 仅两题计分 / Score two items only. |
| 12 | 两周内焦虑、抑郁、情绪与日常影响 / Two weeks of anxiety, depression, mood and impact | 自愿填写，安全提示独立于分数 / Optional. Safety advice is independent of scores. |
| 13 | 部位、侧别、先痛点、扩散顺序及变化 / Sites, side, start, spread and changes | 用患者自己的左右。图形辅助及文字顺序替代纸上画箭头 / Use patient-side orientation, diagram and ordered text. |
| 14 | 上次就诊以来的新情况、约定时段、治疗和活动目标 / Changes since last visit, agreed period, care and goals | 完整起止日可保存日记对照。回忆另列 / Complete dates enable a diary snapshot. Keep recall separate. |

## 怎样读数字 / Interpreting the numbers

- 手册 16、17、43 页。头痛与急性用药分别计算。已知日仅包括明确的有或无，漏记不作无。覆盖率为已知日除以所选日数。可能日数下限为已报有的天数，上限再加未知日。没有已知日就不报比例。第 5 页只对已评分的有痛日求平均峰值。2–3 级日除以 0–3 级可评日，U、NA 与空白分列。旧日记活动分档不换算。自报日数、发作明细及医师复核结果应分开解释。
- 手册 18、19 页。第 6 页在有头痛证据且已用药时试算。首剂和复评时间填 YYYY-MM-DD HH:mm。准确 2 小时无痛且未使用救援药才满足该项。24 和 48 小时分别判断，无痛后再痛请记时间。未达准确时点、信息不足、跨时区或夏令时变化需人工核实。填写不应延误治疗。第 8 页只在执行日数或次数完整且相符时显示全部完成数与已知计划数，部分执行另列。
- 手册 29–31、34 页。睡眠两题每题 4 至 0 分，合计 0–8，分高表示睡眠较好，不设统一界值。焦虑、抑郁各自两题，每题 0 至 3 分，各计 0–6。任一组达到 3 分提示进一步面谈。缺任一题时该组暂不计分。分数不用于确诊、排除风险或建议用药。没有跨维度总分。
- 手册 35、42、43 页。修订保留原回答。在获授权患者的就诊摘要中展开复诊核对提示。医生对照患者现场出示的第 14 页、已授权摘要和用药资料，核实新情况、两期可比性、功能、实际治疗、目标与责任人，再按原流程记录意见。系统不会将勾选提示视为完成审阅。
- 医生判读、ICHD/ICD 分类、鉴别诊断、复诊处置、两期可比性和跨发作研究终点仍由专业人员核实。医生纸质复核表仍可与手册配用。研究试填效率工作簿、导师批注与临床决策规则未作为患者问题或后台收集功能。没有新增研究报名或自动共享。

**English review notes.** Use separate denominators for headache and acute use. Unknown and missing days remain unresolved. A range includes reported days through reported plus unknown days. Daily peak averages use rated headache days only. Count levels 2–3 among days rated 0–3 and list unknown, inapplicable and blank separately. Never convert earlier activity categories or recalled impact into these ratings. Use actual local timestamps (YYYY-MM-DD HH:mm) and the first dose for each endpoint. Check exact timing, rescue, recurrence and clock changes manually. Do not delay care. Full adherence excludes partial use. The adapted sleep pair sums to 0–8, higher is better, without a universal cut-off. GAD-2 and PHQ-2 each total 0–6. A score of 3 or more prompts discussion in this draft. Incomplete pairs are unscored. There is no combined severity score or automatic diagnosis. Corrections retain earlier answers. The optional follow-up prompts use the authorized report only. Review the patient's form in person. Classification, treatment decisions, comparable intervals, study outcomes, the pilot workbook and professional sign-off remain separate.

## 来源与验证边界 / Attribution and limits

- 改编睡眠题 / Adapted SCI items 7 and 3. © Sleepio Ltd. [Espie et al.](https://doi.org/10.1136/bmjopen-2013-004183) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). 中英文措辞、顺序及数字版式已调整，仅用于非商业审阅。Wording, order and layout changed for noncommercial review. [Short-form study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6355290/).
- GAD-2 / PHQ-2 · R. L. Spitzer, J. B. W. Williams, K. Kroenke et al. Educational grant from Pfizer Inc. 双语措辞及出处见手册第 40 页。For sources and bilingual wording see manual page 40.
- 安全提示保留送审稿措辞，可对照 [NHS Headaches](https://www.nhs.uk/symptoms/headaches/)。本次使用模拟数据，临床、跨文化与真机验证仍待完成。Clinical, linguistic and device reviews remain open. Use synthetic data only. [第三方来源与许可 / Attribution and permissions](../NOTICE.md).

