// 荷官面试: long podcast "Real Interview Q1–43 | 深度讲解" (~2.5 h, Alex & Hannah) stored as ~10-min part files, next to the
// two existing episodes (unchanged). Content is encrypted: check wiring + shipped files.
import assert from "node:assert/strict";
import {readFileSync, existsSync, statSync, readdirSync} from "node:fs";
const root = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const sw = read("sw.js"), app = read("app.js");
const files = JSON.parse(/FILES=(\[.*?\]);const HM/s.exec(sw)[1]);
const HM = JSON.parse(/HM=(\{.*?\});/s.exec(sw)[1]);
for (const f of ["content/dealer_pod.json.enc", "content/dealer_pod_real.json.enc", "content/dealer_pod_long.json.enc"]) {
  assert.ok(files.includes(f), f + " in sw FILES"); assert.ok(HM[f], f + " has an HM hash"); assert.ok(existsSync(new URL(f, root)), f + " exists");
}
// parts: part01..partNN, each a few MB (streams on iPhone), lazy (not precached)
const dir = "content/audio/dealer_pod_long/";
const parts = readdirSync(new URL(dir, root)).filter(f => /^part\d\d\.mp3\.enc$/.test(f)).sort();
assert.ok(parts.length >= 10, "split into parts: " + parts.length);
parts.forEach((f, i) => { assert.equal(f, `part${String(i + 1).padStart(2, "0")}.mp3.enc`); const n = statSync(new URL(dir + f, root)).size; assert.ok(n > 500_000 && n < 9_000_000, f + " size " + n); });
assert.ok(!files.some(f => f.includes("audio/dealer_pod")), "episode audio stays lazy");
// older episodes untouched
assert.ok(existsSync(new URL("content/audio/dealer_pod/full.mp3.enc", root)));
assert.ok(existsSync(new URL("content/audio/dealer_pod_real/full.mp3.enc", root)));
// router: part-based episodes go to viewEpParts, single-file episodes still to viewEpisode
const r1 = app.indexOf('if(d.type=="episode"&&d.parts)return viewEpParts(d,id)'), r2 = app.indexOf('if(d.type=="episode")return viewEpisode(d,id)');
assert.ok(r1 > 0 && r2 > r1, "parts route before the single-file route");
assert.match(app, /async function viewEpParts\(d\)\{/);
assert.match(app, /async function viewEpisode\(d\)\{const url=await audioURL\(d\.audio\)/, "old player untouched");
console.log("dealer-pod-long ok");
