import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
const require=createRequire(join(process.env.ALITAS_PLAYWRIGHT_DIR,"package.json"));
const {chromium}=require("playwright");
const base=process.env.ALITAS_TEST_URL??"https://alitas-mz.vercel.app";
const browser=await chromium.launch({headless:true});
const rows=[];
const repeat=Number(process.env.STRESS_REPEATS??"1");
const profiles=[
 {name:"mobile",viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:"no-preference"},
 {name:"desktop",viewport:{width:1440,height:900},reducedMotion:"no-preference"}
];
function quantile(values,p){const s=values.filter(Number.isFinite).sort((a,b)=>a-b);return s.length?s[Math.ceil(s.length*p)-1]:null;}
async function run(profile,iteration){
 const context=await browser.newContext(Object.fromEntries(Object.entries(profile).filter(([k])=>k!=="name")));
 const page=await context.newPage();page.setDefaultTimeout(12000);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const failed=[];page.on("response",r=>{if(r.status()>=400&&r.url().startsWith(base)&&!(r.status()===503&&r.url().endsWith("/api/order/prepare")))failed.push(r.status()+" "+r.url());});
 await page.addInitScript(()=>{
   window.__stress={lcp:0,shifts:[],long:[],frames:[],events:[]};
   const watch=(type,fn)=>{try{new PerformanceObserver(list=>list.getEntries().forEach(fn)).observe({type,buffered:true});}catch{}};
   watch("largest-contentful-paint",e=>window.__stress.lcp=e.startTime);
   watch("layout-shift",e=>{if(!e.hadRecentInput)window.__stress.shifts.push([e.startTime,e.value]);});
   watch("longtask",e=>window.__stress.long.push(e.duration));
   watch("event",e=>window.__stress.events.push(e.duration));
 });
 let row={profile:profile.name,iteration,pass:false,checks:{},metrics:{},errors,failed};
 const check=async(name,fn)=>{try{await fn();row.checks[name]="pass"}catch(e){row.checks[name]=String(e.message).slice(0,500)}};
 try{
  await page.goto(base,{waitUntil:"domcontentloaded",timeout:30000});
  await page.getByTestId("hero-section").waitFor({timeout:20000});
  await page.getByTestId("ignition-skip-button").click();
  await page.getByTestId("ignition-overlay").waitFor({state:"detached"});
  await page.getByTestId("hero-chef-card").locator("img").evaluate(el=>el.decode());
  // Simulate a prolonged browsing session, with 6 complete traversals and
  // sampled frame intervals while moving. No requests are sent to WhatsApp.
  const cdp=await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  const heap=async()=>{await cdp.send("HeapProfiler.collectGarbage");return (await cdp.send("Performance.getMetrics")).metrics.find(x=>x.name==="JSHeapUsedSize")?.value};
  await check("initial",async()=>{assert.equal(await page.locator(".alitas-heat-horizon i").count(),3);assert.equal(await page.getByTestId("combo-add-mexican-combo").count(),1);});
  const before=await heap();
  await check("scroll_and_motion",async()=>{
   const frames=await page.evaluate(async()=>{
    const timings=[];let last=performance.now();const start=last;let frame=0;
    return await new Promise(resolve=>{
     const tick=t=>{timings.push(t-last);last=t;frame++;
       const progress=Math.min(1,(t-start)/12000);
       const distance=Math.max(0,document.documentElement.scrollHeight-innerHeight);
       window.scrollTo({top:distance*(1-Math.abs((progress*12)%2-1)),behavior:"instant"});
       if(progress<1)requestAnimationFrame(tick);else resolve(timings.slice(1));
     };requestAnimationFrame(tick);
    });
   });
   row.metrics.frameP95=quantile(frames,.95);row.metrics.frameP50=quantile(frames,.5);
   row.metrics.frameOver50=frames.filter(v=>v>50).length;row.metrics.frames=frames.length;
   assert.ok(frames.length>30,"Insufficient frame samples");
   await page.locator("#social").evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
   await page.waitForFunction(()=>getComputedStyle(document.querySelector("#social .marquee")).animationPlayState==="running");
  });
  await check("breakpoint_navigation",async()=>{
   await page.setViewportSize({width:390,height:844});
   await page.getByTestId("nav-mobile-menu-button").click();
   await page.getByTestId("mobile-menu").waitFor();
   await page.waitForFunction(()=>{const r=document.querySelector("[data-testid=mobile-menu]")?.getBoundingClientRect();return r&&r.height>=innerHeight-1&&r.width>=innerWidth-1;},null,{timeout:2500});
   await page.setViewportSize({width:1440,height:900});
   await page.waitForFunction(()=>!document.querySelector(".App[data-overlay-active]"),null,{timeout:2500});
   assert.equal(await page.locator("main").getAttribute("inert"),null);
   assert.notEqual(await page.evaluate(()=>document.documentElement.style.overflow),"hidden");
   await page.getByTestId("cart-drawer-trigger").click();
   await page.getByTestId("cart-close").click();
   await page.getByTestId("cart-drawer").waitFor({state:"detached"});
  });
  // Recover a stuck baseline modal by reloading; retain the failure.
  if(row.checks.breakpoint_navigation!=="pass"){
   await page.reload();await page.getByTestId("hero-section").waitFor();
   const skip=page.getByTestId("ignition-skip-button");if(await skip.isVisible())await skip.click().catch(()=>{});
   await page.getByTestId("ignition-overlay").waitFor({state:"detached"});
  }
  await page.setViewportSize(profile.viewport);
  await check("rapid_cart_and_quote",async()=>{
   await page.getByTestId("menu-search").fill("Mexican Burger");
   const add=page.getByTestId("menu-item-add-mexican-burger");
   for(let i=0;i<5;i++)await add.click();
   await page.getByTestId("cart-drawer-trigger").click();
   await page.getByTestId("cart-qty-mexican-burger").waitFor();
   assert.equal(await page.getByTestId("cart-qty-mexican-burger").textContent(),"5");
   await page.getByTestId("cart-store-alitas-jardim").click();
   await page.getByRole("button",{name:"Levantamento",exact:true}).click();
   await page.getByLabel("Nome",{exact:true}).fill("Teste de stress");
   await page.getByTestId("cart-validate").click();
   await page.getByTestId("cart-send").waitFor();
   assert.match(decodeURIComponent(await page.getByTestId("cart-send").getAttribute("href")),/2[.\s]?250 MT/);
   await page.getByRole("button",{name:"Mais Mexican Burger",exact:true}).click();
   await page.getByTestId("cart-send").waitFor({state:"detached"});
   await page.getByTestId("cart-close").click();
   await page.getByTestId("cart-drawer").waitFor({state:"detached"});
   for(let i=0;i<5;i++){
    await page.getByTestId("cart-drawer-trigger").click();
    await page.getByTestId("cart-close").click();
    await page.getByTestId("cart-drawer").waitFor({state:"detached"});
   }
   assert.equal(await page.getByTestId("cart-count-badge").textContent(),"6");
  });
  await check("network_recovery",async()=>{
   await page.getByTestId("cart-drawer-trigger").click();
   const endpoint="**/api/order/prepare";
   await page.route(endpoint,route=>route.fulfill({status:503,contentType:"application/json",body:JSON.stringify({error:"Teste de recuperação"})}));
   await page.getByTestId("cart-validate").click();
   await page.getByText("Teste de recuperação",{exact:true}).waitFor();
   assert.equal(await page.getByTestId("cart-send").count(),0);
   await page.unroute(endpoint);
   await page.getByTestId("cart-validate").click();
   await page.getByTestId("cart-send").waitFor();
   assert.match(decodeURIComponent(await page.getByTestId("cart-send").getAttribute("href")),/2700|2[.\\s]?700/);
   await page.getByTestId("cart-close").click();
   await page.getByTestId("cart-drawer").waitFor({state:"detached"});
  });
  const after=await heap();
  row.metrics.heapBefore=before;row.metrics.heapAfter=after;
  const m=await page.evaluate(()=>({data:window.__stress,resources:performance.getEntriesByType("resource").filter(e=>e.name.startsWith(location.origin)).reduce((n,e)=>n+e.transferSize,0),nodes:document.querySelectorAll("*").length}));
  row.metrics.lcp=m.data.lcp;row.metrics.longTasks=m.data.long.length;row.metrics.longTaskMax=Math.max(0,...m.data.long);
  // CLS maximum session window (1 second gap, max 5 seconds).
  let sum=0,max=0,start=0,last=0;for(const [t,v] of m.data.shifts){if(t-last>1000||t-start>5000){sum=0;start=t;}sum+=v;max=Math.max(max,sum);last=t;}
  row.metrics.cls=max;row.metrics.eventP95=quantile(m.data.events,.95);row.metrics.bytes=m.resources;row.metrics.nodes=m.nodes;
  row.pass=Object.values(row.checks).every(v=>v==="pass")&&errors.length===0&&failed.length===0;
 }catch(e){row.fatal=String(e.message).slice(0,700)}
 finally{await context.close();rows.push(row);console.log("STRESS",JSON.stringify(row));}
}
try{for(let i=1;i<=repeat;i++)for(const p of profiles)await run(p,Number(process.env.STRESS_OFFSET??"0")+i);}
finally{await browser.close();mkdirSync("stress-reports",{recursive:true});writeFileSync("stress-reports/session.json",JSON.stringify(rows,null,2));}
if(rows.some(r=>!r.pass))process.exitCode=1;
