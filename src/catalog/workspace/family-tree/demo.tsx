// Showcase stage for FamilyTree: four generations of one family. Choose someone to light up their line; the options
// change the card size, the fold badges, the zoom bar and motion, and "Defne'yi bul" brings the youngest into view.
import { FamilyTree, type FamilyPartner } from "march/components/workspace/family-tree";
import { Button } from "march/components/actions/button";
import { KAYA } from "./data.ts";

export const code = `<FamilyTree data={family} bind:selected={$who} focus={$find} />`

type V = { size: string; counts: boolean; controls: boolean; motion: boolean }

export default function FamilyTreeDemo(props: { values: V }) {
  let $who: string | null = null
  let $name = ""
  let $find: string | null = null
  return <div class="sc-col" sx={{ gap: 2 }}>
    <div sx={{ flex: ["row", "wrap"], gap: 2 }}>
      <span class="sc-strip-label" aria-live="polite">{() => ($name ? `Seçili: ${$name} — soyu vurgulandı` : "Bir kişiye tıklayın")}</span>
      <Button size="sm" on:click={() => { $find = null; queueMicrotask(() => { $find = "defne" }) }}>Defne'yi bul</Button>
    </div>
    {() => {
      const v = props.values
      return <FamilyTree data={KAYA} cardSize={v.size === "compact" ? [140, 52] : [176, 64]} counts={v.counts} controls={v.controls} motion={v.motion}
        selected={() => $who} setSelected={(id) => { $who = id }} onSelect={(p: FamilyPartner) => { $name = p.name }} focus={() => $find} />
    }}
  </div>
}
