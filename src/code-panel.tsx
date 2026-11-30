// A page panel with its code right beside it, in colour (not behind a tab): the title and a detailed explanation, the
// live result, and the code that draws it. Pages cut that code from their own source (tools/gen-page-code.mjs), so it is
// always what the panel runs.
import "./code-panel.css";
import { CodeView } from "march/ui";

export interface CodeBlock { code: string; lang: string; label: string }

/** `blocks`: the code beside the result (empty: the panel is text and its live part across the width). */
export function CodePanel(props: { id: string; title: string; text: unknown; blocks: readonly CodeBlock[]; children?: unknown }) {
  const blocks = props.blocks.filter((b) => b.code)
  return <section class={blocks.length ? "cp-panel" : "cp-panel is-text"} id={props.id}>
    <header class="cp-head"><h2>{props.title}</h2>{props.text}</header>
    {props.children === undefined ? null : <div class="cp-live">{props.children}</div>}
    {blocks.length ? <div class="cp-code">{blocks.map((b) => <CodeView code={b.code} lang={b.lang} copy label={`${props.title}: ${b.label}`} />)}</div> : null}
  </section>
}
