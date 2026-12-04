// Showcase stage for Countdown: a HADİ event that starts soon (Kordon'da gün batımı yürüyüşü, İzmir). "Son 10 saniye"
// moves the start close so the end celebration plays; "Baştan" starts over from the Options panel's minutes. Every
// option is read.
import { untrack } from "march";
import { Countdown, type CountdownUnit } from "march/components/time/countdown";
import { Button } from "march/components/actions/button";

export const code = `<Countdown to="2026-12-05T18:30:00+03:00" variant="flip" onEnd={() => $live = true} />
<Countdown to={$start} variant="roll" units={["hours", "minutes", "seconds"]} size="lg" />
<Countdown to={$start} variant="ring" labels={{ name: "Yürüyüşe kalan süre", ended: "Başladı!" }} />
// collapse={false} showLabels={false} separator="·" motion={{ end: false }} now={() => Date.now() + serverOffset}`

const UNITS: Record<string, CountdownUnit[] | undefined> = {
  all: undefined, hms: ["hours", "minutes", "seconds"], ms: ["minutes", "seconds"], dh: ["days", "hours", "minutes"],
};
type V = { to: number; variant: string; size: string; units: string; collapse: boolean; showLabels: boolean; separator: string; ended: string; motion: string };

export default function CountdownDemo(props: { values: V }) {
  // the Options panel sets how many minutes are left; a new value starts over from it
  const far = () => Date.now() + untrack(() => props.values.to) * 60e3
  let $to = far()
  let $live = false
  return <div class="sc-stage" sx={{ flex: ["col", "center"], gap: 3 }}>
    {() => { const mins = props.values.to; untrack(() => { $live = false; $to = Date.now() + mins * 60e3 }); return null }}
    <div class="sc-row sc-row-center">
      <Button size="sm" variant="primary" on:click={() => { $live = false; $to = Date.now() + 10e3 }}>Son 10 saniye</Button>
      <Button size="sm" variant="ghost" on:click={() => { $live = false; $to = far() }}>Baştan</Button>
    </div>
    <div sx={{ flex: ["col", "center"], gap: 1 }}>
      <strong>Kordon'da gün batımı yürüyüşü</strong>
      <span sx={{ color: "muted", text: "sm" }}>İzmir · Alsancak · 48 kişi katılıyor</span>
    </div>
    {() => {
      const v = props.values
      const m = v.motion
      return <Countdown to={$to} variant={v.variant as "flip"} size={v.size as "md"} units={UNITS[v.units]} collapse={v.collapse}
        showLabels={v.showLabels} separator={v.separator === "auto" ? undefined : v.separator === "none" ? false : v.separator}
        labels={{ name: "Yürüyüşe kalan süre", ended: v.ended || "Vakit geldi!" }}
        motion={m === "off" ? false : m === "noend" ? { end: false } : m === "slow" ? { duration: 1200 } : true}
        onEnd={() => { $live = true }} />
    }}
    <span sx={{ color: "muted", text: "sm" }}>{() => ($live ? "Yürüyüş başladı: Konak'tan Alsancak'a 🌅" : "Kayıtlar açık · ücretsiz")}</span>
  </div>
}
