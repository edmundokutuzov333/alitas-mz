import { readFileSync, appendFileSync } from "node:fs";
import assert from "node:assert/strict";
let summary="| Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |\n|---|---:|---:|---:|---:|---:|---:|---:|\n";
let below=[];
for (const device of ["mobile","desktop"]){
  const r=JSON.parse(readFileSync("reports/"+device+".json","utf8"));
  assert.ok(!r.runtimeError,JSON.stringify(r.runtimeError));
  const names=["performance","accessibility","best-practices","seo"];
  const scores=names.map(name=>{const value=r.categories[name]?.score;assert.ok(typeof value==="number",name);if(value<=0.9) below.push(device+":"+name+"="+Math.round(value*100));return Math.round(value*100);});
  summary+="| "+[device,...scores,r.audits["largest-contentful-paint"].displayValue,r.audits["cumulative-layout-shift"].displayValue,r.audits["total-blocking-time"].displayValue].join(" | ")+" |\n";
}
console.log(summary);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
assert.deepEqual(below,[],"Lighthouse target is strictly above 90 in every measured category");
