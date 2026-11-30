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
