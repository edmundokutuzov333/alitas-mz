import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const root=process.argv[2]??"stress-artifacts";
const all=[];
function walk(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){const x=path.join(p,e.name);if(e.isDirectory())walk(x);else all.push(x);}}
walk(root);
const q=(a,p)=>{const x=a.filter(Number.isFinite).sort((a,b)=>a-b);return x.length?Math.round(x[Math.ceil(p*x.length)-1]*100)/100:null;};
const summary={revision:process.env.GITHUB_SHA,regression:{},sessions:{},lighthouse:{},failures:[]};
const expectedRegressionScenarios=13; // Includes brand artwork / mask integrity regression.
const logs=all.filter(x=>/regression-\d+\.log$/.test(x));
for(const log of logs){
 const text=fs.readFileSync(log,"utf8");
 const cases=[...text.matchAll(/^(ok|not ok) \d+ - (.+)$/gm)];
 if(cases.length!==expectedRegressionScenarios)summary.failures.push(log+": expected "+expectedRegressionScenarios+" tests, got "+cases.length);
 for(const [,state,name] of cases){
  const entry=summary.regression[name]??={passed:0,failed:0};
  if(state==="ok")entry.passed++;else {entry.failed++;summary.failures.push(log+": "+name);}
 }
}
if(logs.length!==50)summary.failures.push("Expected 50 independent regression runs, received "+logs.length);
if(Object.keys(summary.regression).length!==expectedRegressionScenarios)summary.failures.push("Expected "+expectedRegressionScenarios+" distinct scenarios");
for(const [name,v] of Object.entries(summary.regression))if(v.passed!==50||v.failed!==0)summary.failures.push(name+": not 50/50");
const sessions=all.filter(x=>x.endsWith("/session.json")).flatMap(x=>JSON.parse(fs.readFileSync(x)));
for(const profile of ["mobile","desktop"]){
 const rows=sessions.filter(x=>x.profile===profile);
 const result={runs:rows.length,passed:rows.filter(x=>x.pass).length,metrics:{},checks:{}};
 for(const metric of ["frameP95","frameP50","frameOver50","frames","longTasks","longTaskMax","eventP95","heapBefore","heapAfter","lcp","cls","bytes"]){
  const values=rows.map(x=>x.metrics?.[metric]);result.metrics[metric]={p50:q(values,.5),p75:q(values,.75),p95:q(values,.95),max:q(values,1)};
 }
 for(const name of ["initial","scroll_and_motion","breakpoint_navigation","rapid_cart_and_quote","network_recovery"]){
  result.checks[name]=rows.filter(x=>x.checks[name]==="pass").length;
  if(result.checks[name]!==50)summary.failures.push(profile+" "+name+": "+result.checks[name]+"/50");
 }
 if(rows.length!==50||new Set(rows.map(x=>x.iteration)).size!==50||result.passed!==50)summary.failures.push(profile+": incomplete/failed sessions");
 for(const r of rows.filter(x=>!x.pass))summary.failures.push(profile+" iteration "+r.iteration+": "+JSON.stringify({checks:r.checks,fatal:r.fatal,errors:r.errors,failed:r.failed}));
 summary.sessions[profile]=result;
}
for(const profile of ["mobile","desktop"]){
 const reports=all.filter(x=>new RegExp("lh-"+profile+"-\\d+\\.json$").test(x)).map(x=>JSON.parse(fs.readFileSync(x)));
 const values={performance:reports.map(x=>x.categories.performance.score*100),accessibility:reports.map(x=>x.categories.accessibility.score*100),bestPractices:reports.map(x=>x.categories["best-practices"].score*100),seo:reports.map(x=>x.categories.seo.score*100),lcp:reports.map(x=>x.audits["largest-contentful-paint"].numericValue),cls:reports.map(x=>x.audits["cumulative-layout-shift"].numericValue),tbt:reports.map(x=>x.audits["total-blocking-time"].numericValue)};
 const r={runs:reports.length,metrics:{}};
 for(const [key,items] of Object.entries(values))r.metrics[key]={min:q(items,0.0001),p50:q(items,.5),p75:q(items,.75),p95:q(items,.95),max:q(items,1)};
 if(reports.length!==50)summary.failures.push(profile+" Lighthouse count "+reports.length);
 if(r.metrics.lcp.p75>2500||r.metrics.cls.p75>0.1||r.metrics.tbt.p75>200||r.metrics.performance.p50<90)summary.failures.push(profile+" Lighthouse threshold failed");
 summary.lighthouse[profile]=r;
}
fs.writeFileSync("stress-summary.json",JSON.stringify(summary,null,2));
console.log("STRESS_SUMMARY",JSON.stringify(summary));
const lines=["# Alitas intensive test report","Revision: "+summary.revision,"","## Functional regression",...Object.entries(summary.regression).map(([name,v])=>"- "+name+": "+v.passed+" passed / "+v.failed+" failed"),"","## Extended sessions",...Object.entries(summary.sessions).map(([p,v])=>"- "+p+": "+v.passed+"/"+v.runs+" sessions; median frame p95 "+v.metrics.frameP95.p50+" ms"),"","## Lighthouse",...Object.entries(summary.lighthouse).map(([p,v])=>"- "+p+": "+v.runs+" audits; median score "+v.metrics.performance.p50+"; p75 LCP "+v.metrics.lcp.p75+" ms; p75 CLS "+v.metrics.cls.p75),"","## Failures",...summary.failures.map(x=>"- "+x)];
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,lines.join("\n")+"\n");
assert.equal(summary.failures.length,0,"Intensive validation did not meet all gates");
