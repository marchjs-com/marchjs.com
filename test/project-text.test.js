// layout: "project" holds every file's text as the editor does (LF), so TypeScript's, search's, problems' and the
// outline's offsets are the editor's: a CRLF file with Turkish letters and emoji before a symbol still selects exactly
// that symbol's name (src/playground/project/text.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
const { fromDisk, toDisk, nameRange, offsetOf } = await import("../src/playground/project/text.ts");

const RAW = [
  "// Türkçe: İşığı ılık öğün 😀 — şemsiye",
  "const BRAND = { name: \"HADİ\", mark: \"✨\" }",
  "export function SiteNav(props: { brand: typeof BRAND }) {",
  "  const ünlü = \"çğış\"",
  "  return props",
  "}",
  "export default function App() { return SiteNav({ brand: BRAND }) }",
  "",
].join("\r\n");

test("a CRLF file is held with LF and written back with CRLF; an LF file stays LF", () => {
  const { text, eol } = fromDisk(RAW);
  assert.equal(eol, "\r\n");
  assert.ok(!text.includes("\r"));
  assert.equal(toDisk(text, eol), RAW);
  const lf = fromDisk("a\nb\n");
  assert.equal(lf.eol, "\n");
  assert.equal(toDisk(lf.text, lf.eol), "a\nb\n");
  // a lone CR (old Mac) becomes a line too
  assert.equal(fromDisk("a\rb").text, "a\nb");
});

test("names after Turkish letters and emoji are found at their own offsets (UTF-16, as the editor counts)", () => {
  const { text } = fromDisk(RAW);
  // what TypeScript reports: the offset where each name starts in the text it was given (the LF text)
  for (const name of ["BRAND", "name", "mark", "SiteNav", "ünlü", "App"]) {
    const at = text.indexOf(name === "name" ? "name:" : name);
    const r = nameRange(text, at, name);
    assert.equal(text.slice(r.from, r.to), name, name);
  }
  // the CRLF text would put every offset one character per line further: the cause of a wrong highlight
  const mark = text.indexOf("mark");
  assert.notEqual(RAW.slice(mark, mark + 4), "mark");
});

test("an unnamed export default: its span starts at `export`, the name selected is the one after it, else a caret", () => {
  const { text } = fromDisk(RAW);
  const at = text.indexOf("export default");
  const r = nameRange(text, at, "App", at + 40);
  assert.equal(text.slice(r.from, r.to), "App");
  assert.deepEqual(nameRange(text, at, "default", at + 40), { from: text.indexOf("default", at), to: text.indexOf("default", at) + 7 });
  assert.deepEqual(nameRange(text, at, "nothere", at + 40), { from: at, to: at });
});

test("offsetOf: a line's start (and column) in the LF text", () => {
  const { text } = fromDisk(RAW);
  assert.equal(text.slice(offsetOf(text, 3), offsetOf(text, 3) + 6), "export");
  assert.equal(text.slice(offsetOf(text, 4, 9), offsetOf(text, 4, 13)), "ünlü");
  assert.equal(offsetOf(text, 99), text.length);
});
