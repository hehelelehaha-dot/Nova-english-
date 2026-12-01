import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const app = readFileSync(new URL("./app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const sha = s => createHash("sha256").update(s).digest("hex");
const grab = (s, start, end) => {
  const i = s.indexOf(start); assert.ok(i >= 0, "missing start " + start.slice(0, 40));
  const j = s.indexOf(end, i); assert.ok(j >= 0, "missing end " + end.slice(0, 40));
  return s.slice(i, j);
};

// Existing 点读 / original-audio paths must stay byte-identical to pre-feature functions.
assert.equal(sha(grab(app,
  'async function playSeg(i,k,p){stopAll();setAll(false);const me=RUN,s=d.sents[i],[,,a,b]=s.seg[k];mark(i);LASTBTN=$("dd");',
  "window._dd={i,k,a,b,src:s.oa}}") + "window._dd={i,k,a,b,src:s.oa}}"),
  "b78e3803efcb2db9b726c2b2851b7bbebf0b6fbd9f3165f785e8f9a6293c3e6a");
assert.equal(sha(grab(app, "function playSegOA(s,k,btn){", "function dtWords")),
  "8bce703d08b1338cd70b436f5d67ded9ba3a64aa886e9e403940659bb05a8c28");
assert.equal(sha(grab(app, "async function listenSeg(s,a,b,p){", "function oaDur")),
  "5413d881764e16250c38b1134aabf47f5b0f6c4d9acc2644cf9e0d19eff5abc8");
assert.equal(sha(grab(app, "function dsegHTML(t,hl,sg,hlText){", "function disegHTML")),
  "6d4a83e9cc64d35846fb9414c89136fc4909c1cad7caf76fcfb8f5c948cf363a");
assert.equal(sha(grab(app,
  'document.addEventListener("click",async ev=>{const s=ev.target.closest&&ev.target.closest(".dseg")',
  's.classList.remove("dplay")},true);') + 's.classList.remove("dplay")},true);'),
  "044cc99636faf2d3bc863712570255fe95e96e2f31de1266b52c10ddf3eaa6a6");

// New helpers and surfaces
assert.match(app, /function aiSrc\(s\)\{return s&&\(s\.ai\|\|\(s\.a&&s\.oa&&s\.a!==s\.oa\?s\.a:null\)\)\}/);
assert.match(app, /async function playSegAI\(/);
assert.match(app, /async function listenSegAI\(/);
assert.match(app, /function playDtSegAI\(/);
assert.match(app, /function disegHTML\(/);

// Button only next to existing 点读, never on 荷官面试
assert.match(app, /isDealer=\/\^dealer_\/\.test\(rid\),hasAIDD=!isDealer&&/);
assert.match(app, /\$\{hasDD\?'<button id="dd" class="org">👆 点读<\/button>':""\}\$\{hasAIDD\?'<button type="button" id="aidd" class="org">AI点读<\/button>':""\}/);
assert.match(app, /const aidd=\(fold==="naval"\|\|fold==="ppsy"\)\?'<button type="button" id="aidd" class="org">AI点读<\/button>':""/);
assert.match(app, /👆 点读原声\$\{\(s\.aseg&&s\.aseg\.length&&aiSrc\(s\)\)\?` <button type="button" class="org" id="aidd">AI点读<\/button>`:""\}/);
assert.match(app, /class="org ywai"/);
// 连听 only on naval/ppsy folds (same aidd const)
assert.equal((app.match(/id="aidd"/g) || []).length, 3);

// New button is a gold org pill, not blue link text
assert.match(css, /button#dd\.on,html\[data-theme=t6\] \.bar\.rdbar>button#aidd\.on/);
assert.match(css, /button\.ywai,\.dtplab button\.org\{[^}]*color:#7a5a00/);
assert.doesNotMatch(css, /#aidd[^;{}]*#[0-9a-fA-F]{3,8}[^;{}]*\n[^}]*text-decoration:\s*underline/);
assert.match(css, /\.diseg\{/);
assert.match(css, /\.dtsegai\{/);

// 点读 paths still play original audio
assert.match(grab(app, "async function playSeg(i,k,p){", "window._dd={i,k,a,b,src:s.oa}}"), /audioURL\(s\.oa\)/);
assert.match(grab(app, "function playSegOA(s,k,btn){", "function dtWords"), /audioURL\(s\.oa\)/);
assert.match(grab(app, "async function listenSeg(s,a,b,p){", "function oaDur"), /audioURL\(s\.oa\)/);
assert.match(grab(app, "async function playSegAI(", "window._aidd="), /audioURL\(src\)/);
assert.match(grab(app, "async function listenSegAI(", "async function listenSeg("), /audioURL\(src\)/);
