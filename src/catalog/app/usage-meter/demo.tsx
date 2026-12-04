// Showcase stage for UsageMeter: the plan page of a photo-sharing app. "Fotoğraf yükle" adds 450 MB, "Ay başı" resets
// the API calls; the bars glide to the new numbers and turn warn / danger past the thresholds, the badge pops, the
// upgrade button answers below. Every option is read.
import { UsageMeter, type UsageItem } from "march/components/app/usage-meter";
import { Button } from "march/components/actions/button";
import { Card } from "march/components/data/card";

export const code = `<UsageMeter label="Depolama" used={8.4e9} limit={10e9} format="bytes" resetsAt={nextMonth} onUpgrade={openPlans} />
<UsageMeter title="Bu ay" items={[
  { id: "api", label: "API çağrıları", used: 41200, limit: 50000 },
  { id: "files", label: "Dosyalar", format: "bytes", limit: 10e9, parts: [{ label: "Fotoğraf", value: 3.2e9 }, { label: "Video", value: 2.4e9 }] },
]} upgrade="warn" onUpgrade={openPlans} />`

type V = { variant: string; size: string; warn: number; danger: number; showPercent: boolean; legend: boolean; remaining: boolean; upgrade: string; resets: boolean; color: string; motion: string };

export default function UsageMeterDemo(props: { values: V }) {
  let $photos = 3.6e9
  let $api = 38200
  let $said = ""
  const nextMonth = new Date(Date.now() + 9 * 864e5)
  const items = (): UsageItem[] => [
    { id: "files", label: "Depolama", format: "bytes", limit: 10e9, parts: [
      { label: "Fotoğraf", value: $photos, color: "brand-blue" }, { label: "Video", value: 2.1e9, color: "brand-purple" }, { label: "Diğer", value: 0.6e9, color: "neutral" },
    ] },
    { id: "api", label: "API çağrıları", used: $api, limit: 50000 },
    { id: "seats", label: "Ekip üyeleri", used: 4, limit: 5, format: "number" },
  ]
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button size="sm" variant="primary" on:click={() => { $photos = $photos + 0.45e9; $api = $api + 2600 }}>Fotoğraf yükle</Button>
      <Button size="sm" variant="ghost" on:click={() => { $api = 1200; $photos = 3.6e9 }}>Ay başı</Button>
    </div>
    <Card>
      {() => {
        const v = props.values
        return <UsageMeter title="Plan: Başlangıç" items={items} variant={v.variant as "bar"} size={v.size as "md"}
          thresholds={[v.warn, Math.max(v.warn + 1, v.danger)]} showPercent={v.showPercent} legend={v.legend} remaining={v.remaining}
          upgrade={v.upgrade === "never" ? false : (v.upgrade as "always")} onUpgrade={() => { $said = "Planlar açılıyor: Pro 200 GB" }}
          resetsAt={v.resets ? nextMonth : undefined} color={(v.color || undefined) as "primary"}
          motion={v.motion === "off" ? false : v.motion === "soft" ? { stiffness: 60, damping: 18 } : true} />
      }}
    </Card>
    <p class="sc-demo-call" aria-live="polite">{() => $said}</p>
  </div>
}
