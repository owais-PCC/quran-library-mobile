#!/usr/bin/env node
// Maintainer-run script, not part of the app build.
// Converts translation files downloaded from https://tanzil.net/trans/<id>
// (format: surah|ayah|text, plus # comment lines) into the app's JSON shape,
// without changing any text. Output is committed under public/data/bundled and
// ships inside the app. Tanzil terms: non-commercial use, link back to tanzil.net.
//
// Usage: node scripts/build-tanzil-bundles.mjs <dir-with-downloaded-files>
//        (files named like en.pickthall.txt)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/data/bundled");
const srcDir = process.argv[2];
if (!srcDir) throw new Error("Pass the folder holding the Tanzil .txt files.");

// Tanzil id -> app resource id. Ids shared with the old Quran.com list mean the same translator.
const TRANSLATIONS = {
  "en.pickthall": 19, "en.sahih": 20, "en.yusufali": 22, "en.hilali": 203,
  "en.arberry": 9001, "en.shakir": 9002,
  "ur.jalandhry": 234, "ur.junagarhi": 54, "ur.maududi": 9003,
};
const TAFSIRS = { "ar.muyassar": 16 };

function parse(id) {
  const rows = new Map();
  for (const line of fs.readFileSync(path.join(srcDir, `${id}.txt`), "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const m = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (!m) throw new Error(`${id}: bad line: ${line.slice(0, 60)}`);
    rows.set(`${+m[1]}:${+m[2]}`, m[3]);
  }
  if (rows.size !== 6236) throw new Error(`${id}: expected 6236 ayahs, got ${rows.size}`);
  return rows;
}

const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};

for (const [tid, rid] of Object.entries(TRANSLATIONS)) {
  const ayahs = {};
  for (const [k, text] of parse(tid)) ayahs[k] = { text };
  write(path.join(OUT, "translations", `${rid}.json`), { resourceId: rid, ayahs });
}
for (const [tid, rid] of Object.entries(TAFSIRS)) {
  const bySurah = {};
  for (const [k, text] of parse(tid)) (bySurah[k.split(":")[0]] ??= {})[k] = { text };
  for (const [s, ayahs] of Object.entries(bySurah)) {
    write(path.join(OUT, "tafsirs", String(rid), `${String(s).padStart(3, "0")}.json`), { resourceId: rid, surah: +s, ayahs });
  }
}
console.log("done");
