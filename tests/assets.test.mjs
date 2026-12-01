import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MENU, STORES, COMBOS } from "../src/data/brand.js";

const root = new URL("../public/", import.meta.url);
test("all commercial assets exist and are nonempty", () => {
  const paths = new Set(["/assets/logo.png", "/favicon.png", ...MENU.map(x=>x.img), ...COMBOS.flatMap(x=>[x.poster,...x.layers.map(y=>y.img)])]);
  for (const path of paths) assert.ok(statSync(new URL(path.slice(1), root)).size > 0, path);
  assert.equal(STORES.length,4);
});
test("all imported local media and font references resolve", () => {
  const css = readFileSync(new URL("../src/styles/site.css", import.meta.url), "utf8");
  const paths = new Set([...css.matchAll(/\/site-assets\/[\w.-]+/g)].map(x=>x[0]));
  assert.ok(paths.size > 0);
  for (const path of paths) assert.ok(statSync(new URL(path.slice(1), root)).size > 0, path);
  assert.ok(readdirSync(join(new URL(root).pathname,"site-assets")).length >= paths.size);
});

import { createHash } from "node:crypto";
import manifest from "../src/data/optimized-images.json" with {type:"json"};
import { imageProps } from "../src/lib/media.js";
test("responsive media preserves sources, dimensions, quality and byte savings", () => {
  assert.equal(Object.keys(manifest).length,16);
  let count = 0;
  for (const [source, info] of Object.entries(manifest)) {
    const original = readFileSync(new URL(source.slice(1),root));
    assert.equal(createHash("sha256").update(original).digest("hex"),info.sha256,source+" changed: regenerate derivatives");
    assert.equal(original.length,info.bytes);
    for(const variant of info.variants) {
      const bytes=readFileSync(new URL(variant.src.slice(1),root));
      assert.equal(bytes.length,variant.bytes);
      assert.ok(bytes.length<info.bytes && variant.width<=info.width && variant.height<=info.height,variant.src);
      assert.ok(variant.psnr>=35,variant.src);
      assert.equal(bytes.toString("ascii",8,12),"WEBP");
      count++;
    }
    const props=imageProps(source,"320px",320);
    assert.equal(props.width,info.width); assert.equal(props.height,info.height);
    assert.ok(props.src===source || info.variants.some(v=>v.src===props.src));
  }
  assert.ok(count>=40);
  assert.equal(imageProps("/unknown.png","100px").src,"/unknown.png");
});

import brand from "../src/data/brand-media.json" with {type:"json"};
import { BRAND_MEDIA } from "../src/lib/media.js";
test("supplied brand masters are byte-identical and all display derivatives are verified",()=>{
  assert.equal(Object.keys(brand).length,3);
  for (const [name,entry] of Object.entries(brand)) {
    const original=readFileSync(new URL(entry.original,root));
    const canonical=readFileSync(new URL(entry.src.slice(1),root));
    assert.deepEqual(canonical,original,name);
    assert.equal(createHash("sha256").update(canonical).digest("hex"),entry.sha256);
    assert.equal(canonical.readUInt32BE(16),entry.width);
    assert.equal(canonical.readUInt32BE(20),entry.height);
    assert.ok(entry.variants.length>0);
    for(const v of entry.variants){
      const bytes=readFileSync(new URL(v.src.slice(1),root));
      assert.equal(bytes.length,v.bytes);
      assert.equal(createHash("sha256").update(bytes).digest("hex"),v.sha256);
      assert.equal(bytes.toString("ascii",8,12),"WEBP");
      assert.ok(v.bytes<entry.bytes);
    }
    assert.equal(imageProps(entry.src,"160px",160).width,entry.width);
  }
  for(const icon of brand.emblem.icons){
    const bytes=readFileSync(new URL(icon.src.slice(1),root));
    assert.equal(bytes.readUInt32BE(16),icon.width);
    assert.equal(bytes.readUInt32BE(20),icon.height);
    assert.equal(createHash("sha256").update(bytes).digest("hex"),icon.sha256);
  }
  assert.deepEqual(readFileSync(new URL("favicon.png",root)),readFileSync(new URL(BRAND_MEDIA.favicon.slice(1),root)));
});
