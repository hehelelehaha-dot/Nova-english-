// 荷官面试: separate 连播 episode "Real Interview Q1–43" next to the (unchanged) 30-minute podcast. Content is encrypted: check wiring + shipped files.
import assert from "node:assert/strict";
import {readFileSync, existsSync, statSync} from "node:fs";
const root = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const sw = read("sw.js"), app = read("app.js");
const files = JSON.parse(/FILES=(\[.*?\]);const HM/s.exec(sw)[1]);
const HM = JSON.parse(/HM=(\{.*?\});/s.exec(sw)[1]);
// new episode JSON is cached like the old podcast's JSON; both stay listed
for (const f of ["content/dealer_pod.json.enc", "content/dealer_pod_real.json.enc"]) {
  assert.ok(files.includes(f), f + " in sw FILES"); assert.ok(HM[f], f + " has an HM hash"); assert.ok(existsSync(new URL(f, root)), f + " exists");
}
// audio (lazy like the old podcast: not in FILES): full episode + 8 narrator clips; the 30-min podcast audio is still there
const d = "content/audio/dealer_pod_real/";
assert.ok(statSync(new URL(d + "full.mp3.enc", root)).size > 1_000_000, "full audio present and sane");
for (let i = 1; i <= 8; i++) assert.ok(existsSync(new URL(`${d}n${String(i).padStart(2, "0")}.mp3.enc`, root)), "narrator clip " + i);
assert.ok(!files.some(f => f.includes("audio/dealer_pod")), "episode audio stays lazy, like the old podcast");
assert.ok(existsSync(new URL("content/audio/dealer_pod/full.mp3.enc", root)), "old 30-min podcast audio untouched");
// per-line clips the episode reuses from the Q1-43 boards exist
for (const [b, n] of Object.entries({5: 14, 6: 14, 7: 16, 8: 6, 9: 16, 10: 16, 11: 4})) for (let i = 1; i <= n; i++) assert.ok(existsSync(new URL(`content/audio/dealer/p${b}_${String(i).padStart(2, "0")}.mp3.enc`, root)));
// the player is the existing episode view
assert.match(app, /if\(d\.type=="episode"\)return viewEpisode\(d,id\)/);
console.log("dealer-pod-real ok");
