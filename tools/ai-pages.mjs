#!/usr/bin/env node
// The site's pages for AI agents: /llms.txt, /llms-full.txt and /docs/… (the rules, the guide, the guides, one page per
// component and per module, as Markdown). March publishes them with each release (cdn.marchjs.com/<version>/ai/,
// listed in ai/index.json, made by March's tools/ai-docs.mjs from its sources); here their links move to this site and
// each component page gets a link to its live page (the API reference's `demo`, tools/api-data.mjs). The release's error
// catalog (<version>/errors.json, March's errors/catalog.js) is published as e/errors.json: the page /e/<code> (the
// link in every March error message, src/pages/e.tsx) reads it; its Markdown form is docs/errors.md.
//   node tools/ai-pages.mjs [dist]           write them into dist/ (build.mjs runs it after the build)
//   node tools/ai-pages.mjs --check [dist]   exit 1 when dist/ misses one of them or llms.txt links to a page it lacks
//                                            (a release from before March published them: a warning, exit 0)
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE as ROOT, CDN, aiFile, aiFiles, marchVersion, fetchText } from "./march.mjs";

export const SITE = "https://marchjs.com";

/** Where an ai/ file is served on the site: the two indexes at the root, every page under /docs/. */
export const sitePath = (rel) => (rel === "llms.txt" || rel === "llms-full.txt" ? rel : `docs/${rel}`);

/** Component name → its live page (path), from the API reference the build wrote (public/api/docs-<n>.json). */
function livePages() {
  const dir = join(ROOT, "public", "api");
  const out = new Map();
  for (const f of existsSync(dir) ? readdirSync(dir).filter((f) => /^docs-\d+\.json$/.test(f)) : []) {
    for (const d of Object.values(JSON.parse(readFileSync(join(dir, f), "utf8")))) if (d.demo && !out.has(d.name)) out.set(d.name, d.demo);
  }
  return out;
}

/** The release's errors.json (cached like the AI pages), or null for a release from before March published it. */
async function errorsJson(v) {
  const at = join(ROOT, "node_modules", ".cache", "march-ai", v, "_errors.json");
  if (!existsSync(at)) {
    let text;
    try { text = await fetchText(`${CDN}/${v}/errors.json`); } catch (e) { if (/: 40[34]$/.test(e.message)) return null; throw e; }
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  }
  return readFileSync(at, "utf8");
}

/** The files as the site serves them: site path → text. */
export async function generate() {
  const v = await marchVersion();
  const base = `${CDN}/${v}/ai/`;
  const live = livePages();
  const out = {};
  // a release from before March published them (MARCH_VERSION set to an old one) has none: null
  let rels;
  try { rels = await aiFiles(); } catch (e) { if (/: 40[34]$/.test(e.message)) return null; throw e; }
  // fetched side by side, 32 at a time (the first build of a release downloads them all; later ones read the cache)
  for (let i = 0; i < rels.length; i += 32) await Promise.all(rels.slice(i, i + 32).map(aiFile));
  for (const rel of rels) {
    let text = readFileSync(await aiFile(rel), "utf8");
    if (/\.(md|txt)$/.test(rel)) text = text.split(base).map((part, i) => (i === 0 ? part : part.replace(/^[^)\s>]*/, (r) => `${SITE}/${sitePath(r)}`))).join("");
    const name = rel.startsWith("components/") ? /^# (.+)$/m.exec(text)?.[1] : null;
    if (name && live.has(name)) text = text.replace(/^(- Status: .*)$/m, `$1\n- Live page with editable examples: ${SITE}${live.get(name).split("#")[0]}`);
    out[sitePath(rel)] = text;
  }
  const errors = await errorsJson(v);
  if (errors) out["e/errors.json"] = errors;
  return out;
}

/** What is wrong with dist/: files missing or different, llms.txt links to pages it lacks (null: the release has none). */
export async function problems(dist) {
  const files = await generate();
  if (!files) return null;
  const bad = Object.entries(files).filter(([p, text]) => !existsSync(join(dist, p)) || readFileSync(join(dist, p), "utf8") !== text).map(([p]) => `${p}: missing or out of date`);
  const llms = files["llms.txt"] ?? "";
  if (!llms.startsWith("# March")) bad.push("llms.txt: no `# March` title");
  for (const m of llms.matchAll(/\]\((https:\/\/marchjs\.com\/[^)]+)\)/g)) {
    const p = m[1].slice(`${SITE}/`.length);
    if (/\.(md|txt|json)$/.test(p) && !files[p]) bad.push(`llms.txt links to ${p}, which is not published`);
  }
  return bad;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dist = resolve(args.find((a) => !a.startsWith("--")) ?? join(ROOT, "dist"));
  if (args.includes("--check")) {
    const bad = await problems(dist);
    if (!bad) { console.warn(`⚠ AI pages: March ${await marchVersion()} publishes none (ai/index.json): nothing to check`); process.exit(0); }
    if (bad.length) { console.error(`✖ AI pages:\n  ${bad.slice(0, 20).join("\n  ")}`); process.exit(1); }
    console.log("✔ AI pages: llms.txt, llms-full.txt and docs/ are published and complete");
  } else {
    const files = await generate();
    if (!files) { console.warn(`⚠ AI pages: March ${await marchVersion()} publishes none (ai/index.json): skipped`); process.exit(0); }
    for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(dist, p)), { recursive: true }); writeFileSync(join(dist, p), text); }
    console.log(`✔ AI pages: ${Object.keys(files).length} files (llms.txt, llms-full.txt, docs/)`);
  }
}
