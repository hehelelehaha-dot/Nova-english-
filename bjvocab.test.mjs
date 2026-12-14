// 荷官面试 · 21点词汇: a "words" board (63 words in 6 groups, Fish Narrator clips for every headword and example) listed in content/dealer.json.
// Content is encrypted, so the wiring and shipped files are always checked; when APP_PASSWORD is set the JSON is decrypted and checked too.
import assert from "node:assert/strict";
import {readFileSync, existsSync, readdirSync} from "node:fs";
import {createHash, webcrypto} from "node:crypto";
const root = new URL(".", import.meta.url);
const app = readFileSync(new URL("app.js", root), "utf8"), sw = readFileSync(new URL("sw.js", root), "utf8"), css = readFileSync(new URL("style.css", root), "utf8");
const meta = JSON.parse(readFileSync(new URL("meta.json", root), "utf8"));
const files = JSON.parse(/FILES=(\[.*?\]);const HM/s.exec(sw)[1]);
const HM = JSON.parse(/const HM=(\{.*?\});/s.exec(sw)[1]);
const sha8 = f => createHash("sha256").update(readFileSync(new URL(f, root))).digest("hex").slice(0, 8);

// viewer: groups, IPA, Chinese example, bold marks; both clips play
assert.match(app, /function viewWords\(d\)/);
assert.match(app, /GN=new Map\(\(d\.groups\|\|\[\]\)/, "group headings");
assert.match(app, /class="wg"/);
assert.match(app, /m\.ph\?/); assert.match(app, /class="z exz"/); assert.match(app, /replace\(\/\\\*\\\*\(\.\+\?\)\\\*\\\*\/g,"<b>\$1<\/b>"\)/, "**bold** marks");
assert.match(app, /playP\(m\.aw,rate,m\.w\):playP\(m\.ae,rate,plain\(m\.ex\)\)/, "word + example audio, TTS fallback without ** marks");
assert.match(css, /\.wg\{/); assert.match(css, /\.wc \.exz\{/);
assert.ok(/const view=\(\{reading:viewReading,flash:viewFlash,words:viewWords,/.test(app), "words type still dispatched");

// shipped files
const N = 63;
for (const f of ["content/bjvocab.json.enc", "content/dealer.json.enc"]) {
  assert.ok(files.includes(f), f + " in sw FILES"); assert.equal(HM[f], sha8(f), f + " hash"); assert.ok(existsSync(new URL(f, root)));
}
const aud = readdirSync(new URL("content/audio/bjvocab/", root)).sort();
const want = [];
for (let i = 1; i <= N; i++) { const n = String(i).padStart(3, "0"); want.push("e_" + n + ".mp3.enc", "w_" + n + ".mp3.enc"); }
assert.deepEqual(aud, want.sort(), "63 word + 63 example clips, nothing else");
for (const a of aud) { const f = "content/audio/bjvocab/" + a; assert.ok(files.includes(f), f + " in FILES"); assert.equal(HM[f], sha8(f), f + " hash"); }
assert.ok(sw.startsWith("// Nova 英语 service worker. " + meta.v + " ") && sw.includes('const V="' + meta.v + '"'), "meta v == sw V");
assert.equal(meta.cv, "71f52c6f");
assert.equal(readdirSync(new URL("content/", root)).filter(f => /^dealer_/.test(f)).length, 2, "other dealer boards unchanged");

// decrypted content (needs the app password in the environment)
if (process.env.APP_PASSWORD) {
  const dec = async f => {
    const base = await webcrypto.subtle.importKey("raw", new TextEncoder().encode(process.env.APP_PASSWORD.trim()), "PBKDF2", false, ["deriveKey"]);
    const key = await webcrypto.subtle.deriveKey({name: "PBKDF2", salt: Buffer.from(meta.salt, "base64"), iterations: meta.iter, hash: "SHA-256"}, base, {name: "AES-GCM", length: 256}, false, ["decrypt"]);
    const u = new Uint8Array(readFileSync(new URL(f, root)));
    return new Uint8Array(await webcrypto.subtle.decrypt({name: "AES-GCM", iv: u.slice(0, 12)}, key, u.slice(12)));
  };
  const d = JSON.parse(new TextDecoder().decode(await dec("content/bjvocab.json.enc")));
  assert.equal(d.type, "words"); assert.equal(d.title, "21点词汇"); assert.equal(d.watch, "https://youtu.be/PljDuynF-j0");
  assert.deepEqual(d.groups.map(g => g.name), ["游戏基本概念", "玩家的选择", "结果和赔付", "策略和赌场优势", "赌场相关", "口语表达"]);
  assert.equal(d.items.length, N);
  const per = {}; d.items.forEach((m, i) => {
    assert.equal(m.id, "bjv_" + String(i + 1).padStart(3, "0")); assert.equal(m.n, i + 1);
    assert.ok(m.w && m.zh && m.exz && m.pos, m.id + " fields"); assert.equal((m.ex.match(/\*\*/g) || []).length, 2, m.id + " bold marks");
    assert.ok(d.groups.some(g => g.id === m.g), m.id + " group"); per[m.g] = (per[m.g] || 0) + 1;
    assert.ok(!/[\u2e80-\u2fdf\u31c0-\u31ef\uf900-\ufaff]/.test(JSON.stringify(m)), m.id + " has no radical / compatibility glyphs");
    assert.equal(m.aw, "audio/bjvocab/w_" + String(i + 1).padStart(3, "0") + ".mp3"); assert.equal(m.ae, "audio/bjvocab/e_" + String(i + 1).padStart(3, "0") + ".mp3");
  });
  assert.deepEqual(per, {g1: 11, g2: 14, g3: 10, g4: 12, g5: 6, g6: 10});
  const idx = JSON.parse(new TextDecoder().decode(await dec("content/dealer.json.enc")));
  assert.deepEqual(idx.boards.map(b => b.id), ["dealer_iv_orig", "dealer_iv_fish", "bjvocab"]);
  const b = idx.boards[2]; assert.equal(b.data, "bjvocab.json"); assert.equal(b.kind, "words");
  for (const a of ["w_001", "e_063"]) assert.ok((await dec("content/audio/bjvocab/" + a + ".mp3.enc")).length > 1000);
}
console.log("bjvocab ok" + (process.env.APP_PASSWORD ? " (decrypted)" : " (wiring only; set APP_PASSWORD to check content)"));
