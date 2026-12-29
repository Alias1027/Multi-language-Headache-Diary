// Execute only project-owned synthetic checks with the active Node runtime.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const options=process.argv.slice(2);
if(options.length>1 || (options.length && options[0]!=='--core-only'))throw Error('Usage: node scripts/local-review.mjs [--core-only]');
const stages=[
  ['--test','tests/visit-trace.test.mjs','tests/long-offline-recovery.test.mjs','tests/clinician-access.test.mjs'],
  ['scripts/diary-baseline.mjs']
];
if(!options.length){
  for(const name of ['clinician-tabs-check','trace-browser-check','offline-browser-check','android-browser-check'])
    stages.push(['scripts/'+name+'.mjs']);
}
for(const args of stages){
  console.log('\n> node '+args.join(' '));
  const run=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',windowsHide:true});
  if(run.error)throw run.error;
  if(run.status!==0)process.exit(run.status||1);
}
console.log(options.length?'Core checks passed. Browser checks were not requested.':'Local checks passed, including browser scenarios.');
