import test from "node:test";import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const root=new URL("../",import.meta.url);
test("manifest installable shape",()=>{
  const m=JSON.parse(readFileSync(new URL("manifest.webmanifest",root)));
  assert.equal(m.display,"standalone");assert.ok(m.icons.some(i=>i.sizes==="512x512"));
  assert.ok(m.icons.some(i=>i.purpose==="maskable"));
  for(const i of m.icons)assert.ok(existsSync(new URL(i.src.replace("./",""),root)),i.src);
});
test("index wires manifest, sw registration, install instructions",()=>{
  const html=readFileSync(new URL("index.html",root),"utf8");
  assert.match(html,/manifest\.webmanifest/);assert.match(html,/Install on your phone/);
  assert.match(html,/Add to Home Screen/);assert.match(html,/apple-mobile-web-app-capable/);
  const pwa=readFileSync(new URL("src/pwa.js",root),"utf8");
  assert.match(pwa,/serviceWorker\.register/);
  const sw=readFileSync(new URL("sw.js",root),"utf8");
  assert.match(sw,/chinese-checkers-20261223-cc00001/);
});
test("pointer events unified, hover gated",()=>{
  const app=readFileSync(new URL("src/app.js",root),"utf8");
  assert.match(app,/pointerup/);
  const css=readFileSync(new URL("src/styles/app.css",root),"utf8");
  assert.match(css,/@media \(hover:hover\)/);assert.match(css,/overflow-x:hidden/);
});
