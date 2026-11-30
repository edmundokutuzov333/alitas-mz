import test from "node:test";
import assert from "node:assert/strict";
import { MENU } from "../src/data/brand.js";
import { filterMenu } from "../src/lib/menu-filter.js";
import { secureResponse } from "../src/lib/security-headers.js";
import { handleOrderRequest } from "../src/lib/order-http.js";
test("menu filters combine search, category, price and spice without mutating catalogue", () => {
  assert.equal(filterMenu(MENU, { price:"known" }).length, 4);
  assert.equal(filterMenu(MENU, { price:"pending" }).length, 9);
  assert.deepEqual(filterMenu(MENU, { query:"açúcar coca",cat:"bebidas" }).map(x=>x.id), ["coca-cola-sem-acucar"]);
  assert.deepEqual(filterMenu(MENU, { spice:"hot" }).map(x=>x.id), ["alitas-picantes"]);
  const sorted = filterMenu(MENU,{sort:"price-asc"});
  assert.deepEqual(sorted.slice(0,4).map(x=>x.price),[450,450,700,990]);
  assert.equal(sorted.at(-1).price,null);
  assert.deepEqual(filterMenu(MENU,{sort:"price-desc"}).slice(0,4).map(x=>x.price),[990,700,450,450]);
  assert.equal(MENU[0].id,"mexican-combo");
});
test("security headers preserve body, response status and existing cache policy", async () => {
  const response=secureResponse(new Response("ok",{status:201,headers:{"cache-control":"no-store"}}));
  assert.equal(await response.text(),"ok");
  assert.equal(response.status,201);
  assert.equal(response.headers.get("cache-control"),"no-store");
  assert.equal(response.headers.get("x-frame-options"),"DENY");
  assert.match(response.headers.get("content-security-policy"),/frame-ancestors 'none'/);
});
test("checkout rejects compressed untrusted request bodies",async()=>{
  const response=await handleOrderRequest(new Request("https://alitas-mz.vercel.app/api/order/prepare",{method:"POST",headers:{"content-type":"application/json","content-encoding":"gzip"},body:"{}"}));
  assert.equal(response.status,415);
});
