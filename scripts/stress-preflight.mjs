import assert from "node:assert/strict";
const base=process.env.ALITAS_TEST_URL??"https://alitas-mz.vercel.app";
const expected=process.env.GITHUB_SHA;
assert.match(expected??"",/^[a-f0-9]{40}$/i);
const end=process.argv.includes("--end");
for(let i=0;i<(end?1:50);i++){
  try{
    const r=await fetch(base+"/release.json?stress="+expected,{cache:"no-store",signal:AbortSignal.timeout(10000)});
    const data=await r.json();
    if(r.ok&&data.commit===expected){console.log("Exact revision:",expected);process.exit(0);}
    console.log("Revision:",data.commit);
  }catch(e){console.log(e.message);}
  if(!end)await new Promise(r=>setTimeout(r,5000));
}
throw Error("Production SHA does not match the test revision");
