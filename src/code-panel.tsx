// A page panel with its code right beside it, in colour (not behind a tab): a step number, the title and a detailed
// explanation, then one card with the live result and the code that draws it. Pages cut that code from their own source
// (tools/gen-page-code.mjs), so it is always what the panel runs.
import "./code-panel.css";
import { CodeView } from "march/ui";

export interface CodeBlock { code: string; lang: string; label: string }

/** `blocks`: the code beside the result (none: the panel's content sits under its head, no card). `step`: a number badge. */
export function CodePanel(props: { id: string; title: string; text: unknown; blocks: readonly CodeBlock[]; step?: number; children?: unknown }) {
  const blocks = props.blocks.filter((b) => b.code)
  return <section class="cp-panel" id={props.id}>
    <header class="cp-head">{props.step ? <span class="cp-step" aria-hidden="true">{props.step}</span> : null}<h2>{props.title}</h2>{props.text}</header>
    {blocks.length
      ? <div class="cp-pair">
        <div class="cp-live"><span class="cp-live-tag">Canlı</span>{props.children}</div>
        <div class="cp-code">{blocks.map((b) => <CodeView code={b.code} lang={b.lang} copy label={`${props.title}: ${b.label}`} />)}</div>
      </div>
      : props.children === undefined ? null : <div class="cp-plain">{props.children}</div>}
  </section>
}
