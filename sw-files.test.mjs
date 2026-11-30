// Offline cache list must only name files that exist, and HM hashes must match.
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
import {createHash} from "node:crypto";

const root = new URL(".", import.meta.url);
const sw = readFileSync(new URL("./sw.js", root), "utf8");
const filesM = sw.match(/const FILES=(\[.*?\]);/);
const hmM = sw.match(/const HM=(\{.*?\});/);
assert.ok(filesM && hmM, "FILES / HM literals missing");
const FILES = JSON.parse(filesM[1]);
const HM = JSON.parse(hmM[1]);

assert.equal(FILES.includes("comic.js"), false, "removed section comic.js must not be cached");
assert.ok(FILES.includes("content/talk.json"), "talk catalog should be in the offline list");
assert.ok(FILES.includes("content/scary.json"), "scary catalog should be in the offline list");

const missing = FILES.filter(f => f !== "./" && !existsSync(new URL(f, root)));
assert.deepEqual(missing, [], "FILES points at missing paths: " + missing.slice(0, 8).join(", "));

const noHash = FILES.filter(f => f !== "./" && !HM[f]);
assert.deepEqual(noHash, [], "FILES entries missing HM: " + noHash.slice(0, 8).join(", "));

const extra = Object.keys(HM).filter(f => !FILES.includes(f));
assert.deepEqual(extra, [], "HM keys not in FILES: " + extra.slice(0, 8).join(", "));

const bad = [];
for (const f of FILES) {
  if (f === "./" || !HM[f]) continue;
  const h = createHash("sha256").update(readFileSync(new URL(f, root))).digest("hex").slice(0, 8);
  if (h !== HM[f]) bad.push(f + " " + HM[f] + "!=" + h);
}
assert.deepEqual(bad, [], "HM mismatch: " + bad.slice(0, 8).join(", "));
