import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const base = "https://alitas-mz.vercel.app";
const expected = process.env.GITHUB_SHA;
assert.match(expected ?? "", /^[a-f0-9]{40}$/i);
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
let release;
for(let i=0;i<30;i++){
  try {
    const response=await fetch(base+"/release.json?expected="+expected,{cache:"no-store",signal:AbortSignal.timeout(10000)});
    if(response.ok) release=await response.json();
    if(release?.commit===expected) break;
    console.log("Awaiting production revision",release?.commit ?? "unavailable");
  } catch(error){console.log("Awaiting production",error.message);}
  if(i<29) await sleep(10000);
}
assert.equal(release?.commit,expected,"Production must publish the exact commit under test");
const paths=execFileSync("git",["ls-files","-z","public"]).toString().split("\0").filter(Boolean);
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
for(let i=0;i<paths.length;i+=6){
  await Promise.all(paths.slice(i,i+6).map(async path=>{
    const relative=path.slice("public/".length).split("/").map(encodeURIComponent).join("/");
    const response=await fetch(base+"/"+relative,{signal:AbortSignal.timeout(20000)});
    assert.equal(response.status,200,path);
    assert.equal(hash(Buffer.from(await response.arrayBuffer())),hash(readFileSync(path)),path+" differs from Git");
  }));
}
const home=await fetch(base,{signal:AbortSignal.timeout(15000)});
assert.equal(home.status,200);
assert.equal(home.headers.get("x-content-type-options"),"nosniff");
assert.equal(home.headers.get("x-frame-options"),"DENY");
const html=await home.text();
assert.match(html,/rel="canonical"[^>]*href="https:\/\/alitas-mz\.vercel\.app\//);
assert.match(html,/application\/ld\+json/);
const order=await fetch(base+"/api/order/prepare",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({items:[{id:"mexican-burger",qty:2,price:1}],storeId:"alitas-jardim",mode:"pickup",name:"Validação técnica"}),signal:AbortSignal.timeout(15000)});
assert.equal(order.status,200);
assert.equal(order.headers.get("cache-control"),"no-store");
const quote=await order.json();
assert.equal(quote.subtotal,900);
assert.match(quote.url,/^https:\/\/wa\.me\/258845191537\?text=/);
console.log("Production commit verified:",expected,"; identical public files:",paths.length,"; checkout quote validated without sending.");
