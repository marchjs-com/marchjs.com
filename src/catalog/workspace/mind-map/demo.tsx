// Showcase stage for MindMap: planning a weekend trip. The options change which sides branches grow on, read-only,
// the zoom bar and motion; the strip counts the topics so every edit shows. Enter, Tab, F2, Delete and Ctrl+Z edit.
import { MindMap, type MindNode } from "march/components/workspace/mind-map";
import { TRIP } from "./data.ts";

export const code = `<MindMap bind:value={$plan} sides="both" />`

type V = { sides: string; readonly: boolean; controls: boolean; motion: boolean }

const count = (n: MindNode): number => 1 + (n.children ?? []).reduce((s, c) => s + count(c), 0)

export default function MindMapDemo(props: { values: V }) {
  let $plan: MindNode = TRIP
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => `${count($plan)} konu · Enter konu, Tab alt konu, F2 ad, Delete sil, Ctrl+Z geri al`}</span>
    {() => {
      const v = props.values
      return <MindMap value={() => $plan} setValue={(t) => { $plan = t }} sides={v.sides === "right" ? "right" : v.sides === "left" ? "left" : "both"}
        readonly={v.readonly} controls={v.controls} motion={v.motion} />
    }}
  </div>
}
