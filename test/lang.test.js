// The site's translations (lang/<code>.json, tools/lang.mjs): every translation keeps what the page puts into it and
// around it. A placeholder ({0}, {name}, an ICU block) the translation lost would show a value nowhere; the spaces at
// the ends join a text to the element beside it ("Merhaba <b>dünya</b>").
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../lang/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const holes = (s) => [...s.matchAll(/\{(\d+|[a-zA-Z_]\w*)[,}]/g)].map((m) => m[1]).sort().join(",");
const ends = (s) => `${/^\s*/.exec(s)[0]}|${/\s*$/.exec(s)[0]}`;

test("lang: every language file is a flat map of texts", () => {
  assert.ok(files.includes("en.json"), "English is there");
  for (const f of files) {
    const d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    for (const [k, v] of Object.entries(d)) assert.equal(typeof v, "string", `${f}: ${k}`);
  }
});

test("lang: a translation keeps the text's placeholders and its spaces at the ends", () => {
  for (const f of files) {
    const d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    const bad = Object.entries(d).filter(([k, v]) => holes(k) !== holes(v) || ends(k) !== ends(v) || (k.trim() && !v.trim()));
    assert.deepEqual(bad.slice(0, 5), [], `${f}: ${bad.length} translation(s) changed a placeholder or an edge`);
  }
});

test("lang: the languages the site offers each have a file", () => {
  const src = readFileSync(new URL("../src/lang/langs.ts", import.meta.url), "utf8");
  const list = [...(src.match(/export const LANGS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(list.includes("en") && list.includes("tr"));
  for (const code of list) assert.ok(files.includes(`${code}.json`), `lang/${code}.json`);
});

test("lang: a code value (an identifier the source shows as it is: a prop value, an option name) stays as written in every language", () => {
  const en = JSON.parse(readFileSync(new URL("en.json", dir), "utf8"));
  const ident = (k) => /^[a-z][a-zA-Z0-9]*([-.][a-zA-Z0-9]+)*$/.test(k) || /^"[^"\s]+"$/.test(k);
  const keys = Object.keys(en).filter((k) => en[k] === k && ident(k));
  for (const f of files.filter((f) => f !== "tr.json")) {
    const d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    const changed = keys.filter((k) => k in d && d[k] !== k);
    assert.deepEqual(changed.slice(0, 5), [], `${f}: ${changed.length} code value(s) translated`);
  }
});
