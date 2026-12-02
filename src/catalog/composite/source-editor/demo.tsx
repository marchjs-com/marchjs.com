// Showcase stage for SourceEditor: a short file in the language picked, in the full code editor engine. Every option of
// the panel goes to the running editor at once (the engine options through `options`, the rest as props).
import { untrack } from "march";
import { SourceEditor } from "march/components/composite/source-editor";
import { THEMES, type Values } from "./playground.ts";

// one sample per language: nested blocks (guides, folding, bracket colours), a long line (wrap, ruler), a TODO, tabs,
// colours (swatches in CSS)
const SAMPLES: Record<string, string> = {
  typescript: `// TODO: round once, at the end
import { signal } from "march";

/** The total of a cart, with tax. */
export function total(items: { price: number; qty: number }[], tax = 0.2): number {
\tlet sum = 0;
\tfor (const it of items) {
\t\tif (it.qty > 0) { sum += it.price * it.qty; }
\t}
\treturn Math.round(sum * (1 + tax) * 100) / 100; // a long line, so that wrapping, the ruler and the minimap have something to show
}

export const cart = signal([{ price: 9.9, qty: 2 }, { price: 4.5, qty: 1 }]);
console.log(total(cart()) === 29.16 ? "fine" : "check the tax");
`,
  css: `/* TODO: one more shade for hover */
.card {
\tcolor: #1f2328;
\tbackground: hsl(210 40% 98%);
\tborder: 1px solid rgb(37 99 235 / 0.25);
\tpadding: 12px 16px;
\t&:hover { background: #dbeafe; }
}
@media (prefers-color-scheme: dark) {
\t.card { color: #e2e8f0; background: #0f172a; }
}
`,
  markdown: `# Release notes

## What changed
- The editor loads **on first view** and keeps its place with a skeleton.
- Colours come from the theme: try the dark mode.

> TODO: add screenshots

\`\`\`ts
const answer = 42;
\`\`\`
`,
  json: `{
\t"name": "march-app",
\t"version": "1.4.0",
\t"features": { "search": true, "export": false, "beta": ["editor", "charts"] },
\t"theme": { "accent": "#2563eb", "radius": 10 }
}
`,
  python: `# TODO: cache the totals
from dataclasses import dataclass

@dataclass
class Item:
\tprice: float
\tqty: int = 1

def total(items: list[Item], tax: float = 0.2) -> float:
\tsubtotal = sum(i.price * i.qty for i in items if i.qty > 0)
\treturn round(subtotal * (1 + tax), 2)
`,
};

export default function SourceEditorDemo(props: { values: Values }) {
  let $code = SAMPLES[props.values.sample] ?? SAMPLES["typescript"]!
  let sample = props.values.sample
  const language = (): string => {
    // another language: its sample replaces the text
    if (props.values.sample !== sample) { sample = props.values.sample; untrack(() => { $code = SAMPLES[sample] ?? "" }) }
    return sample
  }
  // every engine option of the panel, as the engine names it (the engine sends on only what changed)
  const options = () => {
    const v = props.values
    return {
      wrap: v.wrap, lineNumbers: v.lineNumbers as "on" | "relative" | "off", fontSize: v.fontSize, lineHeight: v.lineHeight, tabSize: v.tabSize,
      renderWhitespace: v.renderWhitespace as "none" | "tabs" | "all", minimap: v.minimap, overviewRuler: v.overviewRuler, statusBar: v.statusBar,
      folding: v.folding, indentGuides: v.indentGuides, activeIndentGuide: v.activeIndentGuide, bracketColors: v.bracketColors,
      highlightActiveLine: v.highlightActiveLine, dimComments: v.dimComments, todoHighlights: v.todoHighlights, colorSwatches: v.colorSwatches,
      rulers: v.rulers ? [80] : [], focusMode: v.focusMode, caretStyle: v.caretStyle as "line" | "block" | "underline",
      caretBlink: v.caretBlink as "blink" | "smooth" | "phase" | "expand" | "solid", keymapMode: v.keymapMode as "default" | "vim" | "emacs",
      renderer: v.renderer as "dom" | "canvas" | "webgl", direction: v.direction as "ltr" | "rtl", fontLigatures: v.fontLigatures,
      screenReaderMode: v.screenReaderMode,
    }
  }
  return <SourceEditor bind:value={$code} language={language()} height={props.values.height}
    options={options()} theme={THEMES[props.values.theme] ?? null}
    motion={props.values.motion as "full" | "subtle" | "none"} readonly={props.values.readonly} disabled={props.values.disabled}
    m:color={props.values.color || undefined} />
}
