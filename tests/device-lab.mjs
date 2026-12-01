import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {join} from "node:path";
import {mkdirSync,writeFileSync} from "node:fs";
const require=createRequire(join(process.env.ALITAS_PLAYWRIGHT_DIR??process.cwd(),"package.json"));
const pw=require("playwright");
const base=process.env.ALITAS_TEST_URL??"https://alitas-mz.vercel.app";
const profiles=[
 {id:"android-small",engine:"chromium",width:320,height:568,touch:true,dpr:2,slow:true},
 {id:"android-mid",engine:"chromium",width:360,height:800,touch:true,dpr:2,slow:true},
 {id:"iphone-webkit",engine:"webkit",width:390,height:844,touch:true,dpr:3},
 {id:"tablet-webkit",engine:"webkit",width:768,height:1024,touch:true,dpr:2},
 {id:"laptop-chromium",engine:"chromium",width:1366,height:768,dpr:1,slow:true},
 {id:"desktop-firefox",engine:"firefox",width:1440,height:900,dpr:1},
 {id:"desktop-webkit",engine:"webkit",width:1440,height:900,dpr:1},
 {id:"wide-chromium",engine:"chromium",width:1920,height:1080,dpr:1}
];
const selected=profiles.filter(p=>!process.env.QA_PROFILE||p.id===process.env.QA_PROFILE);
assert.ok(selected.length);
const repeat=Number(process.env.QA_REPEATS??2);assert.ok(Number.isInteger(repeat)&&repeat>0&&repeat<=50);
const products=["mexican-combo","txonados-mini","picanha-burger","mexican-burger","cheese-burger","alitas-picantes","mexican-burrito","tacos","twister","alitas-desserts","coca-cola-bombinha","coca-cola-sem-acucar","dose-batata"];
const stores=["alitas-1","alitas-delivery","alitas-matola","alitas-jardim"];
const cats=["combos","burgers","alitas","burritos","twister","sobremesas","bebidas","all"];
const sections=["combos","menu","lojas","delivery","halal","social"];
const rows=[];
mkdirSync("qa-reports",{recursive:true});
const percentile=(a,p)=>{const s=a.filter(Number.isFinite).sort((x,y)=>x-y);return s.length?s[Math.ceil(s.length*p)-1]:null};
for(const profile of selected){
 const browser=await pw[profile.engine].launch({headless:true});
 try{for(let iteration=1;iteration<=repeat;iteration++){
  const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,hasTouch:!!profile.touch,...(profile.engine==="firefox"?{}:{isMobile:!!profile.touch}),reducedMotion:"no-preference",recordVideo:process.env.QA_VIDEO==="1"?{dir:"qa-reports/video"}:undefined});
  const row={profile:profile.id,engine:profile.engine,iteration,checks:[],errors:[],httpErrors:[],networkFailures:[],metrics:{},clicks:0};
  const page=await context.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(45000);
  const testid=id=>page.getByTestId(id);
  const click=async loc=>{await loc.click();row.clicks++};
  const check=async(name,fn)=>{const t=Date.now();try{await fn();row.checks.push({name,pass:true,ms:Date.now()-t})}catch(e){row.checks.push({name,pass:false,ms:Date.now()-t,error:String(e.message).slice(0,1000)});await page.screenshot({path:"qa-reports/"+profile.id+"-"+iteration+"-"+name.replace(/[^a-z0-9_-]/gi,"-")+".png",timeout:5000}).catch(()=>{});}};
  page.on("pageerror",e=>row.errors.push(e.message));
  page.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400&&r.status()!==503)row.httpErrors.push({url:r.url(),status:r.status()})});
  page.on("requestfailed",r=>{if(r.url().startsWith(base)&&!r.failure()?.errorText?.includes("ABORT"))row.networkFailures.push({url:r.url(),reason:r.failure()?.errorText})});
  // No external WhatsApp, phone, maps or social traffic is generated.
  await context.route("**/*",r=>{const u=new URL(r.request().url());return u.origin===new URL(base).origin?r.continue():r.abort()});
  await page.addInitScript(()=>{
   window.__qa={lcp:0,shifts:[],long:[],events:[]};
   for(const [type,cb] of [["largest-contentful-paint",e=>window.__qa.lcp=e.startTime],["layout-shift",e=>{if(!e.hadRecentInput)window.__qa.shifts.push([e.startTime,e.value])}],["longtask",e=>window.__qa.long.push(e.duration)],["event",e=>window.__qa.events.push(e.duration)]]){
    try{new PerformanceObserver(l=>l.getEntries().forEach(cb)).observe({type,buffered:true})}catch{}
   }
  });
  if(profile.slow){const cdp=await context.newCDPSession(page);await cdp.send("Network.enable");await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:100,downloadThroughput:200000,uploadThroughput:93750});await cdp.send("Emulation.setCPUThrottlingRate",{rate:2});}
  const enter=async()=>{await page.goto(base,{waitUntil:"domcontentloaded"});await testid("hero-section").waitFor({timeout:30000});const skip=testid("ignition-skip-button");if(await skip.isVisible())await click(skip).catch(async e=>{if(await testid("ignition-overlay").isVisible())throw e});await testid("ignition-overlay").waitFor({state:"detached"});};
  const closeCart=async()=>{if(await testid("cart-close").isVisible())await click(testid("cart-close"));await testid("cart-drawer").waitFor({state:"detached"});await page.locator(".App[data-overlay-active]").waitFor({state:"detached"});};
  try{
   await enter();
   const cold=await page.evaluate(()=>({perf:window.__qa,bytes:performance.getEntriesByType("resource").reduce((sum,r)=>sum+r.transferSize,0)}));
   row.metrics.initialLcp=cold.perf.lcp||null;row.metrics.initialBytes=cold.bytes;
   await check("brand-and-sections",async()=>{for(const id of ["top",...sections,"contactos"])assert.equal(await page.locator("#"+id).count(),1);await testid("nav-logo").locator("img").evaluate(el=>el.decode());assert.match(await testid("nav-logo").locator("img").evaluate(el=>el.currentSrc),/\/brand\/logo-/);assert.match(await testid("footer-oryon-credit").textContent(),/Oryon Mozambique/);});
   await check("navigation-all-sections",async()=>{for(const id of sections){if(profile.width<1024){await click(testid("nav-mobile-menu-button"));await click(testid("mobile-menu-link-"+id));await testid("mobile-menu").waitFor({state:"detached"});}else await click(testid("nav-link-"+id));await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top<innerHeight&&r.bottom>0},id,{timeout:10000});}await click(testid("footer-back-to-top"));await page.waitForFunction(()=>scrollY<120,null,{timeout:10000});});
   await check("all-categories-and-filter-controls",async()=>{for(const cat of cats){const b=testid("menu-category-tab-"+cat);await click(b);assert.equal(await b.getAttribute("aria-pressed"),"true");}for(const [id,options] of [["menu-price-filter",["known","pending","all"]],["menu-spice-filter",["mild","medium","hot","all"]],["menu-sort",["price-asc","price-desc","spice","featured"]]])for(const option of options)await testid(id).selectOption(option);await testid("menu-search").fill("nenhum-produto-qa-xyz");await page.getByText("Nenhum produto encontrado.",{exact:true}).waitFor();await click(page.getByRole("button",{name:"Ver todo o menu"}));});
   await check("add-all-13-products",async()=>{for(const id of products){const b=testid("menu-item-add-"+id);await click(b);await page.waitForFunction(n=>Number(document.querySelector("[data-testid=cart-count-badge]")?.textContent)===n,products.indexOf(id)+1);}await click(testid("cart-drawer-trigger"));assert.equal(await page.locator('[data-testid^="cart-item-"]').count(),13);assert.match(await testid("cart-subtotal").textContent(),/2[.\s]?590/);assert.match(await testid("cart-drawer").textContent(),/9 item\(s\)/);});
   await check("cart-geometry-and-quantity",async()=>{await testid("cart-drawer").waitFor();for(const name of ["Mexican Burger","Picanha Burger","Tacos"]){await click(page.getByRole("button",{name:"Mais "+name,exact:true}));await click(page.getByRole("button",{name:"Menos "+name,exact:true}));}const geometry=await page.locator(".alitas-store-option,.alitas-mode-option").evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {h:r.height,padding:Math.min(...["paddingTop","paddingRight","paddingBottom","paddingLeft"].map(k=>parseFloat(s[k]))),overflow:el.scrollWidth-el.clientWidth}}));assert.equal(geometry.length,6);assert.ok(geometry.every(v=>v.h>=56&&v.padding>=10&&v.overflow<=1),JSON.stringify(geometry));});
   await check("all-stores-both-delivery-modes",async()=>{await testid("cart-drawer").waitFor();const name=page.getByLabel("Nome",{exact:true});await name.fill("QA automatizado");for(const store of stores){await click(testid("cart-store-"+store));for(const mode of ["Levantamento","Entrega"]){await click(page.getByRole("button",{name:mode,exact:true}));if(mode==="Entrega"){await page.getByLabel("Bairro",{exact:true}).fill("Bairro de teste");await page.getByLabel("Morada / ponto de referência",{exact:true}).fill("Referência de teste");}const response=page.waitForResponse(r=>r.url().endsWith("/api/order/prepare")&&r.request().method()==="POST");await click(testid("cart-validate"));const r=await response;assert.equal(r.status(),200);const body=await r.json();assert.equal(body.subtotal,2590);assert.equal(body.pending,9);assert.match(body.url,/^https:\/\/wa\.me\/258\d+\?text=/);await testid("cart-send").waitFor();assert.equal(await testid("cart-send").getAttribute("href"),body.url);await name.fill("QA automatizado "+mode);await testid("cart-send").waitFor({state:"detached"});}}});
   await check("preview-error-recovery-and-clear",async()=>{await click(page.getByRole("button",{name:"PRÉ-VISUALIZAR MENSAGEM",exact:true}));await testid("cart-preview").waitFor();assert.match(await testid("cart-preview").textContent(),/Mexican Burger/i);await click(page.getByRole("button",{name:"ESCONDER MENSAGEM",exact:true}));await page.route("**/api/order/prepare",r=>r.fulfill({status:503,contentType:"application/json",body:JSON.stringify({error:"QA falha simulada"})}));try{await click(testid("cart-validate"));await page.getByRole("alert").filter({hasText:"QA falha simulada"}).waitFor();assert.equal(await testid("cart-send").count(),0);}finally{await page.unroute("**/api/order/prepare");}await click(testid("cart-validate"));await testid("cart-send").waitFor();await click(page.getByRole("button",{name:"Esvaziar pedido"}));await testid("cart-validate").waitFor({state:"detached"});await closeCart();});
   // Independently recover the interface before testing other sections.
   await closeCart().catch(()=>{});
   await check("map-all-pins-and-links",async()=>{for(const id of stores){const pin=testid("map-pin-"+id);await click(pin);await page.waitForFunction(id=>document.querySelector(`[data-testid="map-pin-${id}"]`)?.getAttribute("aria-pressed")==="true",id);const links=await testid("store-card-"+id).locator("a[href]").evaluateAll(a=>a.map(x=>x.getAttribute("href")));assert.ok(links.some(x=>x.startsWith("tel:")));assert.ok(links.some(x=>x.startsWith("https://wa.me/")));assert.ok(links.some(x=>x.includes("google.")));}const links=await page.locator('a[data-testid^="footer-social-"],a[data-testid^="social-link-"]').evaluateAll(a=>a.map(x=>x.href));assert.ok(links.length>=14&&links.every(x=>x.startsWith("https://")));});
   await check("sound-and-replay-ignition",async()=>{const b=testid("footer-sound-toggle");const before=await b.getAttribute("aria-pressed");await click(b);assert.notEqual(await b.getAttribute("aria-pressed"),before);await click(b);assert.equal(await b.getAttribute("aria-pressed"),before);await click(testid("reignite-footer-button"));await testid("ignition-overlay").waitFor();await click(testid("ignition-skip-button"));await testid("ignition-overlay").waitFor({state:"detached"});});
   await check("scroll-frames-and-lazy-images",async()=>{const sample=await page.evaluate(async()=>{const frames=[];let last=performance.now(),start=last;return await new Promise(resolve=>{function tick(t){frames.push(t-last);last=t;const p=Math.min(1,(t-start)/10000);scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*(1-Math.abs((p*6)%2-1)),behavior:"instant"});if(p<1)requestAnimationFrame(tick);else resolve(frames.slice(1))}requestAnimationFrame(tick)})});row.metrics.frameP50=percentile(sample,.5);row.metrics.frameP95=percentile(sample,.95);row.metrics.framesOver50=sample.filter(v=>v>50).length;row.metrics.frameCount=sample.length;assert.ok(sample.length>20);await page.locator("#contactos").scrollIntoViewIfNeeded();await testid("footer-brand-logo").evaluate(el=>el.decode());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));});
   await check("reload-and-cart-persistence",async()=>{await testid("menu-search").fill("Mexican Burger");await click(testid("menu-item-add-mexican-burger"));await page.reload({waitUntil:"domcontentloaded"});await testid("hero-section").waitFor({timeout:30000});const skip=testid("ignition-skip-button");if(await skip.isVisible())await click(skip).catch(()=>{});await testid("ignition-overlay").waitFor({state:"detached"});await click(testid("cart-drawer-trigger"));assert.equal(await testid("cart-qty-mexican-burger").textContent(),"1");await closeCart();});
   const m=await page.evaluate(()=>({perf:window.__qa,bytes:performance.getEntriesByType("resource").reduce((sum,r)=>sum+r.transferSize,0)}));
   row.metrics.observedLcpLastNavigation=m.perf.lcp||null;row.metrics.longTasksLastNavigation=m.perf.long.length;row.metrics.bytesLastNavigation=m.bytes;row.metrics.eventP95LastNavigation=percentile(m.perf.events,.95);
  }catch(e){row.fatal=String(e.message).slice(0,1000)}
  finally{row.pass=!row.fatal&&row.checks.length===11&&row.checks.every(c=>c.pass)&&row.errors.length===0&&row.httpErrors.length===0&&row.networkFailures.length===0;rows.push(row);console.log("QA_RESULT",JSON.stringify(row));await context.close();writeFileSync("qa-reports/"+profile.id+".json",JSON.stringify(rows.filter(x=>x.profile===profile.id),null,2));}
 }}finally{await browser.close()}
}
if(rows.some(r=>!r.pass))process.exitCode=1;
