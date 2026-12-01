import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";

const base = process.env.ALITAS_TEST_URL ?? "http://127.0.0.1:4173";
const require = createRequire(join(process.env.ALITAS_PLAYWRIGHT_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
let browser;
before(async () => { browser = await chromium.launch({ headless: true }); });
after(async () => { await browser?.close(); });

async function enter(page) {
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByTestId("hero-section").waitFor({ timeout: 20000 });
  const skip = page.getByTestId("ignition-skip-button");
  if (await skip.isVisible()) {
    try { await skip.click({ timeout: 3000 }); } catch (error) {
      if (await page.getByTestId("ignition-overlay").isVisible()) throw error;
    }
  }
  await page.getByTestId("ignition-overlay").waitFor({ state: "detached" });
}

test("SSR document exposes menu and store contacts before hydration", async () => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()["x-frame-options"], "DENY");
    assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), "https://alitas-mz.vercel.app/");
    assert.equal(await page.locator('link[rel=icon][sizes="48x48"]').getAttribute("href"),"/brand/favicon-48.png");
    await page.getByRole("heading", { name: "Alitas · Maputo e Matola" }).waitFor();
    await page.getByRole("heading", { name: "Mexican Combo", exact: true }).waitFor();
    assert.equal(await page.getByRole("link", { name: "Pedir no WhatsApp" }).count(), 4);
    assert.match(await page.getByTestId("footer-oryon-credit").textContent(), /Idealizado e desenvolvido pela\s*Oryon Mozambique™/);
  } finally { await context.close(); }
});
test("desktop search, cart, canonical server quote and WhatsApp handoff", async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await enter(page);
    assert.match(await page.getByTestId("footer-oryon-credit").textContent(), /Idealizado e desenvolvido pela\s*Oryon Mozambique™/);
    await page.getByTestId("menu-price-filter").selectOption("known");
    await page.getByTestId("menu-item-tacos").waitFor({state:"detached"});
    await page.getByTestId("menu-sort").selectOption("price-asc");
    assert.equal(await page.locator("[data-testid=menu-grid] article").first().getAttribute("data-testid"), "menu-item-picanha-burger");
    await page.getByTestId("menu-search").fill("Mexican Burger");
    await page.getByTestId("menu-item-mexican-burger").waitFor();
    await page.getByTestId("menu-item-tacos").waitFor({ state: "detached" });
    await page.getByTestId("menu-item-add-mexican-burger").click();
    await page.getByTestId("cart-drawer-trigger").click();
    await page.getByTestId("cart-drawer").waitFor();
    await page.getByTestId("cart-store-alitas-jardim").click();
    await page.getByRole("button", { name: "Levantamento", exact: true }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Teste de integração");
    await page.getByTestId("cart-validate").click();
    const send = page.getByTestId("cart-send");
    await send.waitFor({ timeout: 15000 });
    assert.match(await send.getAttribute("href"), /^https:\/\/wa.me\/258845191537\?text=/);
    assert.match(decodeURIComponent(await send.getAttribute("href")), /450 MT/);
    await page.keyboard.press("Escape");
    await page.getByTestId("cart-drawer").waitFor({ state: "detached" });
    assert.deepEqual(errors, []);
    const direct = await page.request.post(base + "/api/order/prepare", { data: { items: [{ id: "mexican-burger", qty: 1, price: 1 }], storeId: "alitas-jardim", mode: "pickup", name: "Teste" } });
    assert.equal(direct.status(), 200);
    assert.equal((await direct.json()).subtotal, 450);
  } finally { await context.close(); }
});
test("mobile navigation and cart survive narrow viewport and reload", async () => {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await enter(page);
    const headerButtons = await page.locator(".alitas-nav-actions > button").evaluateAll(buttons => buttons.map(b => ({ x: b.getBoundingClientRect().x, right: b.getBoundingClientRect().right })));
    assert.ok(headerButtons.every((button, i) => i === 0 || button.x >= headerButtons[i - 1].right - 1), JSON.stringify(headerButtons));
    await page.getByTestId("nav-mobile-menu-button").click();
    await page.getByTestId("mobile-menu-link-menu").click();
    await page.getByTestId("mobile-menu").waitFor({ state: "detached" });
    await page.getByTestId("menu-category-tab-combos").click();
    await page.getByTestId("menu-item-add-mexican-combo").click();
    await page.reload();
    await page.getByTestId("hero-section").waitFor();
    const skip = page.getByTestId("ignition-skip-button");
    if (await skip.isVisible()) await skip.click().catch(() => {});
    await page.getByTestId("ignition-overlay").waitFor({ state: "detached" });
    await page.getByTestId("cart-drawer-trigger").click();
    await page.getByTestId("cart-item-mexican-combo").waitFor();
    assert.equal(await page.getByTestId("cart-qty-mexican-combo").textContent(), "1");
    const widths = await page.getByTestId("cart-drawer").evaluate(el => ({ width: el.getBoundingClientRect().width, viewport: innerWidth }));
    assert.ok(widths.width <= widths.viewport + 1);
  } finally { await context.close(); }
});

test("full motion ignition responds to holding and releases into the site", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base, { waitUntil: "domcontentloaded" });
    const hold = page.getByTestId("ignition-button-hold");
    await hold.waitFor({ timeout: 20000 });
    const rect = await hold.boundingBox();
    assert.ok(rect);
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await page.mouse.down();
    const artwork=page.getByTestId("ignition-brand-logo");
    await artwork.evaluate(el=>el.decode());
    assert.match(await artwork.evaluate(el=>new URL(el.currentSrc).pathname),/^\/brand\/logo-/);
    await page.waitForFunction(()=>{const img=document.querySelector("[data-testid=ignition-brand-logo]");return img&&Number(getComputedStyle(img.parentElement).opacity)>.95;},{},{timeout:10000});
    await page.getByTestId("ignition-overlay").waitFor({ state: "detached", timeout: 15000 });
    await page.mouse.up();
    await page.getByTestId("hero-section").waitFor();
    assert.equal(await page.locator(".alitas-heat-horizon i").count(), 3);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test("cart limit prevents false success, and combined menu filters work", async () => {
  const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  try {
    await context.addInitScript(() => { if (!localStorage.getItem("alitas_cart_v1")) localStorage.setItem("alitas_cart_v1",JSON.stringify([{id:"mexican-burger",qty:20}])); });
    const page=await context.newPage();
    await enter(page);
    await page.getByTestId("menu-search").fill("Mexican Burger");
    const button=page.getByTestId("menu-item-add-mexican-burger");
    await button.waitFor();
    assert.equal(await button.isDisabled(),true);
    await page.getByTestId("menu-search").fill("");
    await page.getByTestId("menu-spice-filter").selectOption("hot");
    await page.getByTestId("menu-item-alitas-picantes").waitFor();
    await page.getByTestId("menu-item-tacos").waitFor({state:"detached"});
    assert.equal(await page.locator("[data-testid=menu-grid] article").count(),1);
  } finally { await context.close(); }
});

test("real-motion mobile product selection never overlays the open checkout", async () => {
  const context = await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:"no-preference"});
  try {
    const page = await context.newPage();
    await enter(page);
    await page.getByTestId("menu-category-tab-burgers").click();
    const add = page.getByTestId("menu-item-add-mexican-burger");
    await add.click();
    const dock = page.getByTestId("mobile-dock-cart");
    await dock.click();
    const drawer = page.getByTestId("cart-drawer");
    await drawer.waitFor();
    const visual = await page.evaluate(() => {
      const drawer = document.querySelector('[data-testid="cart-drawer"]');
      const toast = [...document.querySelectorAll("[data-sonner-toast]")].find(el=>{const r=el.getBoundingClientRect();return r.width>0 && r.height>0 && getComputedStyle(el).visibility!=="hidden" && getComputedStyle(el).opacity!=="0";});
      const toaster = document.querySelector("[data-sonner-toaster]");
      const flight = document.querySelector('[data-testid="cart-flight-layer"] img');
      return {drawerZ:getComputedStyle(drawer).zIndex,toastZ:toaster?getComputedStyle(toaster).zIndex:null,toastVisible:!!toast,flightVisible:!!flight,toastOverDrawer:!!toast && !!toaster && Number(getComputedStyle(toaster).zIndex)>Number(getComputedStyle(drawer).zIndex)};
    });
    console.log("Checkout layering:", JSON.stringify(visual));
    assert.equal(visual.toastOverDrawer,false,"Notification above active checkout");
    assert.equal(visual.flightVisible,false,"Product animation remains above checkout");
    await page.getByTestId("cart-close").click();
    await drawer.waitFor({state:"detached"});
    await page.locator(".App[data-overlay-active]").waitFor({state:"detached"});
    await page.waitForFunction(() => ["cart-drawer-trigger","mobile-dock-cart"].includes(document.activeElement?.getAttribute("data-testid")), {timeout:5000});
    assert.equal(await page.getByTestId("cart-count-badge").textContent(),"1");
  } finally { await context.close(); }
});

async function assertClickable(locator) {
  await locator.scrollIntoViewIfNeeded();
  await locator.click({ trial:true, timeout:8000 });
  const hit=await locator.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const x=r.left+r.width/2,y=r.top+r.height/2;
    const top=document.elementFromPoint(x,y);
    return {ok:!!top && el.contains(top),target:top?.outerHTML.slice(0,240),rect:[r.x,r.y,r.width,r.height]};
  });
  assert.ok(hit.ok,JSON.stringify(hit));
}
for (const [width,height] of [[320,568],[390,844],[768,1024],[1440,900]]) {
  test(`checkout geometry and multi-product changes ${width}x${height}`, async () => {
    const context=await browser.newContext({viewport:{width,height},isMobile:width<768,hasTouch:width<768,reducedMotion:"reduce"});
    try {
      const page=await context.newPage();
      await enter(page);
      await page.getByTestId("menu-category-tab-burgers").click();
      const add=page.getByTestId("menu-item-add-mexican-burger");
      await assertClickable(add); await add.click();
      await page.getByTestId("menu-item-add-picanha-burger").click();
      await page.getByTestId("cart-drawer-trigger").click();
      const drawer=page.getByTestId("cart-drawer");await drawer.waitFor();
      await page.waitForFunction(() => {const r=document.querySelector("[data-testid=cart-drawer]")?.getBoundingClientRect();return r && r.left>=-1 && r.right<=innerWidth+1;});
      const geometry=await drawer.evaluate(el=>{
        const r=el.getBoundingClientRect(),header=el.querySelector("header").getBoundingClientRect(),body=el.querySelector("[data-testid=cart-scroll-region]").getBoundingClientRect(),footer=el.querySelector("footer").getBoundingClientRect();
        return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:innerWidth,h:innerHeight,headerBottom:header.bottom,bodyTop:body.top,bodyBottom:body.bottom,footerTop:footer.top,bodyHeight:body.height,overflow:el.scrollWidth-el.clientWidth};
      });
      assert.ok(geometry.left>=-1&&geometry.right<=geometry.w+1&&geometry.top>=-1&&geometry.bottom<=geometry.h+1,JSON.stringify(geometry));
      assert.ok(geometry.headerBottom<=geometry.bodyTop+1&&geometry.bodyBottom<=geometry.footerTop+1&&geometry.bodyHeight>50&&geometry.overflow<=1,JSON.stringify(geometry));
      const plus=page.getByRole("button",{name:"Mais Mexican Burger",exact:true});await assertClickable(plus);await plus.click();
      assert.equal(await page.getByTestId("cart-qty-mexican-burger").textContent(),"2");
      assert.match(await page.getByTestId("cart-subtotal").textContent(),/1[.\s]?350/);
      await page.getByRole("button",{name:"Menos Picanha Burger",exact:true}).click();
      await page.getByTestId("cart-item-picanha-burger").waitFor({state:"detached"});
      // Measure actual computed padding and content geometry, not just clickability.
      const options=await drawer.evaluate(el=>{
        const read=selector=>Array.from(el.querySelectorAll(selector)).map(button=>{
          const s=getComputedStyle(button),r=button.getBoundingClientRect();
          const children=Array.from(button.children).map(child=>{const c=child.getBoundingClientRect();return {left:c.left-r.left,right:r.right-c.right,top:c.top-r.top,bottom:r.bottom-c.bottom};});
          return {x:r.x,y:r.y,w:r.width,h:r.height,padding:[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft].map(parseFloat),children,overflow:button.scrollWidth-button.clientWidth};
        });
        return {stores:read(".alitas-store-option"),modes:read(".alitas-mode-option")};
      });
      console.log("Checkout choice spacing",width,JSON.stringify(options));
      assert.equal(options.stores.length,4);assert.equal(options.modes.length,2);
      for(const item of [...options.stores,...options.modes]){
        assert.ok(item.padding.every(n=>n>=10),JSON.stringify(item));
        assert.ok(item.h>=56&&item.overflow<=1,JSON.stringify(item));
        assert.ok(item.children.every(c=>c.left>=9&&c.right>=9&&c.top>=9&&c.bottom>=9),JSON.stringify(item));
      }
      for(const group of [options.stores,options.modes]){
        for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
          const a=group[i],b=group[j];
          assert.ok(Math.abs(a.w-b.w)<1,JSON.stringify(group));
          if(Math.abs(a.y-b.y)<1){assert.ok(b.x-a.x-a.w>=9&&Math.abs(a.h-b.h)<1,JSON.stringify(group));}
          else {assert.ok(b.y-a.y-a.h>=9,JSON.stringify(group));}
        }
      }
      const store=page.getByTestId("cart-store-alitas-jardim");await assertClickable(store);await store.click();
      await page.getByRole("button",{name:"Levantamento",exact:true}).click();
      await page.getByLabel("Nome",{exact:true}).fill("Teste de layout");
      if(width===320){await page.setViewportSize({width,height:340});await page.waitForFunction(()=>document.querySelector("[data-testid=cart-drawer]").getBoundingClientRect().bottom<=innerHeight+1);}
      const validate=page.getByTestId("cart-validate");await assertClickable(validate);await validate.click();
      const send=page.getByTestId("cart-send");await send.waitFor();await assertClickable(send);
      assert.match(decodeURIComponent(await send.getAttribute("href")),/900 MT/);
      await page.getByRole("button",{name:"Mais Mexican Burger",exact:true}).click();
      await send.waitFor({state:"detached"});
      await page.getByTestId("cart-close").click();
      await drawer.waitFor({state:"detached"});
      await page.locator(".App[data-overlay-active]").waitFor({state:"detached"});
      assert.equal(await page.getByTestId("cart-count-badge").textContent(),"3");
      assert.notEqual(await page.evaluate(()=>document.documentElement.style.overflow),"hidden");
    } finally {await context.close();}
  });
}

// Validate the actual browser-selected files, not merely the generated manifest.
test("mobile selects lighter images and pauses offscreen motion without removing it", async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:"no-preference"});
  try {
    const page=await context.newPage();
    await enter(page);
    const logo=page.getByTestId("nav-logo").locator("img");
    const hero=page.getByTestId("hero-chef-card").locator("img");
    await logo.evaluate(el=>el.decode()); await hero.evaluate(el=>el.decode());
    const selections=await page.evaluate(()=>{
      const img=selector=>{const el=document.querySelector(selector);return {src:new URL(el.currentSrc).pathname,bytes:performance.getEntriesByName(el.currentSrc).at(-1)?.encodedBodySize??null};};
      return {logo:img('[data-testid="nav-logo"] img'),hero:img('[data-testid="hero-chef-card"] img')};
    });
    console.log("Mobile selected media",JSON.stringify(selections));
    assert.match(selections.logo.src,/^\/brand\/logo-/);
    assert.match(selections.hero.src,/^\/media\/chef-bags-/);
    assert.equal(await page.getByTestId("combo-add-mexican-combo").count(),1);
    assert.equal(await page.getByTestId("combos-desktop-track").count(),0);
    await page.waitForFunction(()=>document.querySelector("#social")?.hasAttribute("data-motion-offscreen"));
    assert.equal(await page.locator("#social .marquee").first().evaluate(el=>getComputedStyle(el).animationPlayState),"paused");
    await page.locator("#social").evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await page.waitForFunction(()=>{const el=document.querySelector("#social .marquee");return el&&getComputedStyle(el).animationPlayState==="running";});
    assert.equal(await page.locator("#social .marquee").count(),2);
  }finally{await context.close();}
});
test("desktop keeps the pinned combo experience with no duplicate cards",async()=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  try{
    const page=await context.newPage();await enter(page);
    await page.getByTestId("combos-desktop-track").waitFor();
    assert.equal(await page.getByTestId("combos-stacked-track").count(),0);
    assert.equal(await page.getByTestId("combo-add-mexican-combo").count(),1);
    assert.equal(await page.getByTestId("combo-add-txonados-mini").count(),1);
  }finally{await context.close();}
});

test("new brand artwork retains the existing footer and Halal animation layers",async()=>{
  for(const width of [390,1440]){
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"no-preference"});
    try{
      const page=await context.newPage();await enter(page);
      const footer=page.getByTestId("footer-brand-logo");
      await footer.scrollIntoViewIfNeeded();await footer.evaluate(el=>el.decode());
      await page.waitForFunction(()=>{const img=document.querySelector("[data-testid=footer-brand-logo]");return img&&getComputedStyle(img.parentElement).getPropertyValue("--alitas-logo-mask").includes("/brand/logo-");});
      assert.match(await footer.evaluate(el=>new URL(el.currentSrc).pathname),/^\/brand\/logo-/);
      const seal=page.getByTestId("halal-seal");await seal.scrollIntoViewIfNeeded();
      await seal.locator("img").evaluate(el=>el.decode());
      assert.match(await seal.locator("img").evaluate(el=>new URL(el.currentSrc).pathname),/^\/brand\/halal-/);
      assert.equal(await seal.locator(".shine-sweep").count(),1);
      assert.equal(await page.getByTestId("site-footer").locator(".logo-shine").count(),1);
      assert.match(await page.getByTestId("site-footer").locator('img[alt="Selo Certificado Halal"]').getAttribute("src"),/^\/brand\/halal-/);
      assert.equal(await page.locator('img[src="/assets/logo.png"],img[src="/assets/halal.png"]').count(),0);
    }finally{await context.close();}
  }
});
