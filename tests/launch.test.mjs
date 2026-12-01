import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {join} from "node:path";
const require=createRequire(join(process.env.ALITAS_PLAYWRIGHT_DIR??process.cwd(),"package.json"));
const playwright=require("playwright");
const engine=process.env.ALITAS_ENGINE??"chromium";
const base=process.env.ALITAS_TEST_URL??"https://alitas-mz.vercel.app";
let browser;
before(async()=>{browser=await playwright[engine].launch({headless:true});});
after(async()=>{await browser?.close();});
async function enter(page){
 await page.goto(base,{waitUntil:"domcontentloaded"});
 await page.getByTestId("hero-section").waitFor({timeout:20000});
 const skip=page.getByTestId("ignition-skip-button");
 if(await skip.isVisible())await skip.click().catch(async e=>{if(await page.getByTestId("ignition-overlay").isVisible())throw e;});
 await page.getByTestId("ignition-overlay").waitFor({state:"detached"});
}
for(const [width,height] of [[390,844],[1440,900]]){
 test(engine+" launch checkout "+width+"x"+height,async()=>{
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<768,...(engine==="firefox"?{}:{isMobile:width<768}),reducedMotion:"no-preference",deviceScaleFactor:width<768?2:1});
  try{
   const page=await context.newPage();page.setDefaultTimeout(15000);
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await enter(page);
   if(width<768){
    await page.getByTestId("nav-mobile-menu-button").click();
    await page.getByTestId("mobile-menu").waitFor();
    await page.setViewportSize({width:1200,height:800});
    await page.locator(".App[data-overlay-active]").waitFor({state:"detached"});
    await page.setViewportSize({width,height});
    await page.getByTestId("nav-mobile-menu-button").click();
    await page.getByTestId("mobile-menu-link-menu").click();
    await page.getByTestId("mobile-menu").waitFor({state:"detached"});
   }
   await page.getByTestId("menu-search").fill("Mexican Burger");
   await page.getByTestId("menu-item-add-mexican-burger").click();
   await page.getByTestId("cart-drawer-trigger").click();
   await page.getByTestId("cart-qty-mexican-burger").waitFor();
   const cards=await page.locator(".alitas-store-option,.alitas-mode-option").evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el);return {padding:Math.min(parseFloat(s.paddingTop),parseFloat(s.paddingLeft),parseFloat(s.paddingRight),parseFloat(s.paddingBottom)),height:el.getBoundingClientRect().height,overflow:el.scrollWidth-el.clientWidth};}));
   assert.equal(cards.length,6);assert.ok(cards.every(c=>c.padding>=10&&c.height>=56&&c.overflow<=1),JSON.stringify(cards));
   await page.getByTestId("cart-store-alitas-jardim").click();
   await page.getByRole("button",{name:"Entrega",exact:true}).click();
   await page.getByLabel("Nome",{exact:true}).fill("Teste de lançamento");
   await page.getByLabel("Bairro",{exact:true}).fill("Bairro de teste");
   await page.getByLabel("Morada / ponto de referência",{exact:true}).fill("Referência de teste");
   const validate=page.getByTestId("cart-validate");
   await page.route("**/api/order/prepare",r=>r.fulfill({status:503,contentType:"application/json",body:JSON.stringify({error:"Falha simulada"})}));
   await validate.click();
   await page.getByText("Falha simulada",{exact:true}).waitFor();
   assert.equal(await page.getByTestId("cart-send").count(),0);
   await page.unroute("**/api/order/prepare");
   await validate.click();
   const send=page.getByTestId("cart-send");await send.waitFor();
   assert.match(decodeURIComponent(await send.getAttribute("href")),/450 MT/);
   assert.match(await send.getAttribute("href"),/^https:\/\/wa\.me\/258845191537\?text=/);
   await page.getByRole("button",{name:"Mais Mexican Burger",exact:true}).click();
   await send.waitFor({state:"detached"});
   await page.getByTestId("cart-close").click();
   await page.locator(".App[data-overlay-active]").waitFor({state:"detached"});
   await page.reload();await page.getByTestId("hero-section").waitFor();
   const skip=page.getByTestId("ignition-skip-button");if(await skip.isVisible())await skip.click().catch(async e=>{if(await page.getByTestId("ignition-overlay").isVisible())throw e;});
   await page.getByTestId("ignition-overlay").waitFor({state:"detached"});
   assert.equal(await page.getByTestId("cart-count-badge").textContent(),"2");
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 });
}
test(engine+" progressive fallback on failed interactive chunk",async()=>{
 const context=await browser.newContext({reducedMotion:"reduce"});
 try{
  const page=await context.newPage();
  let blocked=0;
  await page.route(/\/assets\/AlitasApp-[^/]+\.js(?:\?.*)?$/,r=>{blocked++;return r.abort("failed");});
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await page.getByTestId("experience-recovery").waitFor({timeout:20000});
  assert.ok(blocked>0,"interactive module was not blocked");
  await page.getByRole("heading",{name:"Mexican Combo",exact:true}).waitFor();
  assert.equal(await page.getByRole("link",{name:"Pedir no WhatsApp"}).count(),4);
  await page.unroute(/\/assets\/AlitasApp-[^/]+\.js(?:\?.*)?$/);
  await page.getByRole("button",{name:"Recarregar experiência"}).click();
  await page.getByTestId("hero-section").waitFor({timeout:20000});
 }finally{await context.close();}
});
