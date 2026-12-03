// 荷官面试: real phone-screen question boards (dealer_05..11) + reference blocks (type "ref"). Content is encrypted, so this checks wiring + shipped files.
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
const root = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const app = read("app.js"), sw = read("sw.js"), css = read("style.css");

// ref items route to viewRef; reading/episode routes untouched; ref boards never enter 句子听写
assert.match(app, /if\(d\.type=="ref"\)return viewRef\(d\)/);
assert.match(app, /if\(d\.type=="episode"\)return viewEpisode\(d,id\)/);
assert.match(app, /dealerBoards\(\)\)if\(b&&b\.kind!="ref"&&!hid\(b\)\)/);
assert.match(app, /isDealer=\/\^dealer_\/\.test\(rid\)/, "dealer boards keep AI点读 off");
assert.match(app, /hasAIDD=!isDealer&&/);
const vr = /function viewRef\(d\)\{[\s\S]*?\n\}\n/.exec(app)[0];
assert.ok(vr.includes("esc("), "cells are escaped");
assert.doesNotMatch(vr, /<a |href=/, "no links, so no blue link text");

// style: inherits theme colors, no blue
const dref = css.slice(css.indexOf(".dref{"));
assert.ok(dref.length > 100);
assert.doesNotMatch(dref, /#(00|0a|1a|2a)[0-9a-f]{2}[ef][0-9a-f]\b|blue/i);

// shipped files: 8 question boards + 3 refs, all listed in the sw FILES with a hash; the old mock Part 1/2 boards are gone
const files = JSON.parse(/FILES=(\[.*?\]);const HM/s.exec(sw)[1]);
const need = [...Array(8)].map((_, i) => `content/dealer_${String(i + 5).padStart(2, "0")}.json.enc`)
  .concat(["dealer_ref_facts", "dealer_ref_vocab", "dealer_ref_wording"].map(n => `content/${n}.json.enc`));
for (const f of need) { assert.ok(files.includes(f), f + " in sw FILES"); assert.ok(existsSync(new URL(f, root)), f + " exists"); }
for (const f of ["content/dealer_01.json.enc", "content/dealer_02.json.enc"]) { assert.ok(!files.includes(f)); assert.ok(!existsSync(new URL(f, root))); }

// audio: 90 clips (86 + 4 supplement) (lazy, not in sw FILES); old Part 1/2 clips removed
const aud = (b, n) => new URL(`content/audio/dealer/p${b}_${String(n).padStart(2, "0")}.mp3.enc`, root);
const counts = {5: 14, 6: 14, 7: 16, 8: 6, 9: 16, 10: 16, 11: 4, 12: 4};
for (const [b, n] of Object.entries(counts)) for (let i = 1; i <= n; i++) assert.ok(existsSync(aud(b, i)), `p${b}_${i}`);
assert.ok(!existsSync(aud(1, 1)) && !existsSync(aud(2, 1)));
assert.ok(!files.some(f => f.includes("audio/dealer/")));
console.log("dealer-real ok");
