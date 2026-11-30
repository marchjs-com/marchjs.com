// A page section: a step number, the title and a detailed explanation, then its content (on /start and /themes/tokens:
// an example in MarchIDE's "example" layout, the preview and the code that draws it).
import "./code-panel.css";

/** `step`: a number badge before the title. */
export function CodePanel(props: { id: string; title: string; text: unknown; step?: number; children?: unknown }) {
  return <section class="cp-panel" id={props.id}>
    <header class="cp-head">{props.step ? <span class="cp-step" aria-hidden="true">{props.step}</span> : null}<h2>{props.title}</h2>{props.text}</header>
    {props.children === undefined ? null : <div class="cp-plain">{props.children}</div>}
  </section>
}
