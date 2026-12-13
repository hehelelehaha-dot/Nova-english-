// 荷官面试: the section now holds only the real in-person interview recording, as two reading boards:
// dealer_iv_orig (original audio sliced per sentence) and dealer_iv_fish (Fish Audio re-voiced). Content is encrypted, so this checks wiring + shipped files.
import assert from "node:assert/strict";
import {readFileSync, existsSync, readdirSync} from "node:fs";
const root = new URL(".", import.meta.url);
const app = readFileSync(new URL("app.js", root), "utf8"), sw = readFileSync(new URL("sw.js", root), "utf8");

assert.match(app, /isDealer=\/\^dealer_\/\.test\(rid\)/, "dealer boards keep AI点读 off");
const files = JSON.parse(/FILES=(\[.*?\]);const HM/s.exec(sw)[1]);
const HM = JSON.parse(/const HM=(\{.*?\});/s.exec(sw)[1]);
for (const f of ["content/dealer.json.enc", "content/dealer_iv_orig.json.enc", "content/dealer_iv_fish.json.enc"]) {
  assert.ok(files.includes(f), f + " in sw FILES"); assert.ok(HM[f], f + " hashed"); assert.ok(existsSync(new URL(f, root)), f + " exists");
}
// every old interview board / podcast is gone
const left = readdirSync(new URL("content/", root)).filter(f => /^dealer_/.test(f));
assert.deepEqual(left.sort(), ["dealer_iv_fish.json.enc", "dealer_iv_orig.json.enc"]);
assert.ok(!files.some(f => /content\/dealer_(0|1|pod|ref)/.test(f)), "old dealer boards not in sw FILES");
for (const d of ["dealer_pod", "dealer_pod_long", "dealer_pod_real"]) assert.ok(!existsSync(new URL(`content/audio/${d}`, root)), d + " removed");

// audio: 118 original clips + 118 Fish clips, lazy (not in sw FILES)
const aud = readdirSync(new URL("content/audio/dealer/", root));
const N = 118;
for (let i = 1; i <= N; i++) { const n = String(i).padStart(3, "0"); assert.ok(aud.includes(`o_${n}.mp3.enc`), "o_" + n); assert.ok(aud.includes(`f_${n}.mp3.enc`), "f_" + n); }
assert.equal(aud.length, 2 * N, "no stale clips");
assert.ok(!files.some(f => f.includes("audio/dealer/")));
console.log("dealer-interview ok");
