export * from '../public/domain.mjs';
import {createReport, dates, dateAt} from '../public/domain.mjs';
import {dailyScale} from '../public/daily-scale.mjs';

export function createVisitReport(vault, from, to, language, now=new Date().toISOString()) {
  const report=createReport(vault,from,to,language,now,{visitEvidence:true});
  report.visitEvidenceVersion=1;
  const today=dateAt(now,vault.timezone);
  const eligible=new Set(dates(from,to).filter(date=>date>=vault.enrolled && date<today));
  report.dailyScale=dailyScale(vault.days,eligible);
  return report;
}
