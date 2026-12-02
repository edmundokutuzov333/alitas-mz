import {createRequire} from "node:module";
import {join,resolve} from "node:path";
import {mkdirSync,writeFileSync,renameSync} from "node:fs";
import {performance} from "node:perf_hooks";
const require=createRequire(join(process.env.ALITAS_PLAYWRIGHT_DIR??process.cwd(),"package.json"));
const {chromium}=require("playwright");
const base=process.env.ALITAS_TEST_URL??"https://alitas-mz.vercel.app";
const profile=process.env.TOUR_PROFILE??"desktop";
if(!["desktop","mobile"].includes(profile))throw Error("Invalid profile");
const mobile=profile==="mobile";
const size=mobile?{width:430,height:932}:{width:1920,height:1080};
const pace=Number(process.env.TOUR_PACE??1);
if(!Number.isFinite(pace)||pace<0.5||pace>2)throw Error("Invalid pace");
const output=resolve(process.env.TOUR_OUTPUT??"tour-output");
mkdirSync(output,{recursive:true});
const chapters=[],errors=[];
const browser=await chromium.launch({headless:true,args:["--autoplay-policy=no-user-gesture-required"]});
let context,page,video;
const start=performance.now();
const elapsed=()=>Math.round((performance.now()-start)/100)/10;
const sleep=ms=>page.waitForTimeout(Math.round(ms*pace));
const mark=name=>{chapters.push({name,seconds:elapsed()});console.log("CHAPTER",elapsed(),name);};
const tid=id=>page.getByTestId(id);
async function click(locator){
 await locator.scrollIntoViewIfNeeded();
 await sleep(300);
 if(mobile)await locator.tap({timeout:15000});
 else {
  const r=await locator.boundingBox();
  if(r)await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:16});
  await sleep(200);
  await locator.click({timeout:15000});
 }
 await sleep(600);
}
async function type(locator,value){
 await click(locator);await locator.fill("");await locator.pressSequentially(value,{delay:65});await sleep(500);
}
async function stage(name,fn){
 mark(name);
 try{await fn();}
 catch(e){errors.push({chapter:name,error:String(e.message).slice(0,1500)});console.error("CHAPTER WARNING",name,e.message);}
}
// Scroll the actual browser document. No DOM replacement, mockups, screenshots
// assembled into motion, or CSS changes. Slow scrolling keeps sticky sequences visible.
async function glide(target,velocity=360,selector=null){
 const result=await page.evaluate(async({target,velocity,selector})=>{
  const el=selector?document.querySelector(selector):document.scrollingElement;
  if(!el)throw Error("Scroll container missing");
  const current=el.scrollTop,max=Math.max(0,el.scrollHeight-el.clientHeight);
  const end=Math.min(max,Math.max(0,target));
  const distance=end-current;
  if(Math.abs(distance)<2)return;
  const duration=Math.max(500,Math.abs(distance)/velocity*1000);
  const start=performance.now();
  await new Promise(resolve=>{
   function frame(t){
    const p=Math.min(1,(t-start)/duration);
    // Soft acceleration and deceleration; no speed jumps between sections.
    const q=p*p*(3-2*p);
    el.scrollTo({top:current+distance*q,behavior:"instant"});
    if(p<1)requestAnimationFrame(frame);else resolve();
   }
   requestAnimationFrame(frame);
  });
  return el.scrollTop;
 },{target,velocity:velocity/pace,selector});
 await sleep(550);return result;
}
async function section(id,offset=90,velocity=360){
 const y=await page.locator("#"+id).evaluate(el=>el.getBoundingClientRect().top+scrollY);
 await glide(y-offset,velocity);await sleep(1300);
}
async function through(id,velocity=300){
 const end=await page.locator("#"+id).evaluate(el=>el.getBoundingClientRect().bottom+scrollY-innerHeight+70);
 const current=await page.evaluate(()=>scrollY);
 if(end>current)await glide(end,velocity);
 await sleep(1000);
}
async function drawerScroll(target){await glide(target,250,'[data-testid="cart-scroll-region"]');}
async function closeCart(){if(await tid("cart-close").isVisible())await click(tid("cart-close"));await tid("cart-drawer").waitFor({state:"detached",timeout:15000});}
async function enter(){
 await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
 const hold=tid("ignition-button-hold");
 await hold.waitFor({timeout:30000});await sleep(1800);
 const r=await hold.boundingBox();if(!r)throw Error("Hold control missing");
 const x=r.x+r.width/2,y=r.y+r.height/2;
 if(mobile){
  const cdp=await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
  try{await tid("ignition-overlay").waitFor({state:"detached",timeout:22000});}
  finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}).catch(()=>{});await cdp.detach();}
 }else{
  await page.mouse.move(x,y,{steps:24});await page.mouse.down();
  try{await tid("ignition-overlay").waitFor({state:"detached",timeout:22000});}
  finally{await page.mouse.up();}
 }
 await tid("hero-section").waitFor();await sleep(2200);
}
try{
 context=await browser.newContext({viewport:size,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:"no-preference",recordVideo:{dir:output,size}});
 page=await context.newPage();video=page.video();page.setDefaultTimeout(15000);
 page.on("pageerror",e=>errors.push({chapter:"browser",error:e.message}));
 // All contacts remain on screen, but no calls, external navigation or real orders.
 await context.route("**/*",route=>{
  const u=new URL(route.request().url());
  return u.origin===new URL(base).origin?route.continue():route.abort();
 });
 await stage("01 / Ignição completa",enter);
 if(await tid("ignition-overlay").isVisible()){
  errors.push({chapter:"ignition",error:"Full ignition did not finish; skip used to preserve rest of tour"});
  await click(tid("ignition-skip-button"));await tid("ignition-overlay").waitFor({state:"detached"});
 }
 await stage("02 / Hero, chef, parallax e partículas",async()=>{
  await tid("hero-section").waitFor();await sleep(1800);
  if(!mobile){const r=await tid("hero-chef-card").boundingBox();if(r){for(const [x,y] of [[.25,.3],[.8,.3],[.8,.8],[.3,.8],[.5,.5]]){await page.mouse.move(r.x+r.width*x,r.y+r.height*y,{steps:25});await sleep(500);}}}
  await through("top",280);
 });
 await stage("03 / Marquee e os dois combos",async()=>{
  await section("combos",0,300);await through("combos",230);
 });
 await stage("04 / Catálogo completo, todos os produtos",async()=>{
  await section("menu",90,320);await through("menu",290);
 });
 await stage("05 / Pesquisa, categorias, filtros e adição",async()=>{
  await section("menu",90,700);
  await click(tid("menu-category-tab-burgers"));await sleep(1000);
  await click(tid("menu-price-filter"));await tid("menu-price-filter").selectOption("known");await sleep(900);
  await tid("menu-sort").selectOption("price-asc");await sleep(800);
  await type(tid("menu-search"),"Mexican Burger");
  await click(tid("menu-item-add-mexican-burger"));await sleep(950);
  await click(page.getByRole("button",{name:"Limpar filtros",exact:true}));
  await type(tid("menu-search"),"Mexican Combo");
  await click(tid("menu-item-add-mexican-combo"));
  await click(page.getByRole("button",{name:"Limpar filtros",exact:true}));
  await type(tid("menu-search"),"Tacos");
  await click(tid("menu-item-add-tacos"));await sleep(900);
  await click(page.getByRole("button",{name:"Limpar filtros",exact:true}));
 });
 await stage("06 / Carrinho e preparação real do pedido",async()=>{
  // A fresh profile only contains the demonstration items added above.
  if(!(await tid("cart-count-badge").isVisible()))await click(tid("menu-item-add-mexican-burger"));
  await click(tid("cart-drawer-trigger"));await tid("cart-drawer").waitFor();await sleep(1400);
  if(await tid("cart-qty-mexican-burger").count()){await click(page.getByRole("button",{name:"Mais Mexican Burger",exact:true}));await sleep(1000);}
  await click(tid("cart-store-alitas-jardim"));await sleep(800);
  await click(page.getByRole("button",{name:"Levantamento",exact:true}));await sleep(900);
  await click(page.getByRole("button",{name:"Entrega",exact:true}));
  await type(page.getByLabel("Nome",{exact:true}),"Cliente demonstração");
  await type(page.getByLabel("Bairro",{exact:true}),"Maputo");
  await type(page.getByLabel("Morada / ponto de referência",{exact:true}),"Referência de demonstração");
  await click(page.getByRole("button",{name:"PRÉ-VISUALIZAR MENSAGEM",exact:true}));
  await sleep(1800);
  await click(tid("cart-validate"));await tid("cart-send").waitFor({timeout:20000});await sleep(2500);
  // Stop before external WhatsApp: preparation is real; sending is not performed.
  await drawerScroll(0);await sleep(700);await closeCart();
 });
 await stage("07 / Lojas, mapa e contactos",async()=>{
  await closeCart();await section("lojas",90,420);
  for(const id of ["alitas-1","alitas-delivery","alitas-matola","alitas-jardim"]){
   const pin=tid("map-pin-"+id);
   try{await click(pin);}catch(e){errors.push({chapter:"map-"+id,error:e.message.slice(0,300)});}
   const y=await tid("store-card-"+id).evaluate(el=>el.getBoundingClientRect().top+scrollY);
   await glide(y-130,440);await sleep(1300);
  }
  await through("lojas",290);
 });
 for(const [id,label] of [["delivery","08 / Delivery e passos de encomenda"],["halal","09 / Certificação Halal"],["social","10 / Galeria social e campanhas"],["contactos","11 / Rodapé, contactos e Oryon"]]){
  await stage(label,async()=>{await section(id,90,300);await through(id,280);});
 }
 await stage("12 / Navegação real pelo cabeçalho e regresso",async()=>{
  if(mobile){await click(tid("nav-mobile-menu-button"));await sleep(1600);await click(tid("mobile-menu-link-menu"));await tid("mobile-menu").waitFor({state:"detached"});}
  else await click(tid("nav-link-menu"));
  await sleep(2200);await click(tid("nav-logo"));await sleep(2600);
 });
 mark("Fim da visita");await sleep(1800);
}catch(e){errors.push({chapter:"fatal",error:String(e.message).slice(0,2000)});}
finally{
 await context?.close().catch(e=>errors.push({chapter:"recording",error:e.message}));
 if(video){try{const source=await video.path();renameSync(source,join(output,"alitas-"+profile+".webm"));}catch(e){errors.push({chapter:"video",error:e.message});}}
 await browser.close();
 writeFileSync(join(output,"alitas-"+profile+"-chapters.json"),JSON.stringify({url:base,profile,viewport:size,chapters,errors,durationSeconds:elapsed(),audio:false},null,2));
 console.log("TOUR_COMPLETE",profile,"warnings",errors.length);
}
if(errors.length)process.exitCode=2;
