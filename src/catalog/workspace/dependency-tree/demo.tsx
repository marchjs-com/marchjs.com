// Showcase stage for DependencyTree: the packages of an online shop with an outdated router, a vulnerable chart
// library, a repeated package and a cycle. The options change the open depth, dedupe, the toolbar and the summary;
// the strip shows the path of the chosen package ("why is this here?").
import { DependencyTree } from "march/components/workspace/dependency-tree";
import { SHOP } from "./data.ts";

export const code = `<DependencyTree data={pkg} depth={1} onSelect={(p) => $why = p.path.join(" › ")} />`

type V = { depth: number; dedupe: boolean; toolbar: boolean; summary: boolean }

export default function DependencyTreeDemo(props: { values: V }) {
  let $why = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($why ? `Neden burada: ${$why}` : "Bir pakete tıklayın: kökten ona giden yol görünür")}</span>
    {() => {
      const v = props.values
      return <DependencyTree data={SHOP} depth={v.depth} dedupe={v.dedupe} toolbar={v.toolbar} summary={v.summary} height={320}
        onSelect={(p) => { $why = p.path.join(" › ") }} />
    }}
  </div>
}
