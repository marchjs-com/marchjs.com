// One preview for every MarchIDE workspace: only src/playground/preview-host.tsx makes preview frames
// (playground/preview.html) and reaches their runtime (__marchRuntime). A layout that builds its own frame would drift
// from the others (its toolbar, its Console, its error places): it must ask preview-host for one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../src/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const files = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(n) ? [p] : []; });
const OWNER = "playground/preview-host.tsx";
// the frame's own side (it sets __marchRuntime) is the runtime, not a host
const FRAME_SIDE = new Set(["playground/preview-frame.ts", "playground/preview-runtime.ts", "playground/preview-share.ts"]);

test("only preview-host.tsx creates preview frames and reaches their runtime", () => {
  const bad = [];
  for (const f of files(root)) {
    const rel = relative(root, f).split("\\").join("/");
    if (rel === OWNER || FRAME_SIDE.has(rel)) continue;
    const text = readFileSync(f, "utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "");
    if (/playground\/preview\.html/.test(text)) bad.push(`${rel}: playground/preview.html`);
    if (/__marchRuntime/.test(text)) bad.push(`${rel}: __marchRuntime`);
  }
  assert.deepEqual(bad, [], "use createPreviewHost / createTestRuntime from src/playground/preview-host.tsx");
});

test("the component and the project preview show the same toolbar (one definition)", () => {
  const read = (p) => readFileSync(join(root, p), "utf8");
  for (const layout of ["playground/layouts/component.tsx", "playground/layouts/project.tsx"]) {
    assert.match(read(layout), /<AppPreview[^>]*toolbar=\{PREVIEW_TOOLBAR\}/, `${layout}: toolbar={PREVIEW_TOOLBAR}`);
    assert.match(read(layout), /<CaptureTools\b|captureTools\(\)/, `${layout}: the shared capture buttons`);
    assert.match(read(layout), /createConsole\(/, `${layout}: the shared Console`);
    assert.match(read(layout), /<ConsoleTools[ >]/, `${layout}: the shared Console tools`);
  }
});
