// Showcase stage for StageTimer: a talk on the HADİ İstanbul stage with a five-minute warning. "Son 5 dakikaya atla"
// moves the clock so the warning, danger and overtime phases show at once; every option of the panel is read.
import { StageTimer, type StagePhase } from "march/components/time/stage-timer";
import { Button } from "march/components/actions/button";

export const code = `<StageTimer duration={20 * 60e3} title="Topluluklar şehri nasıl değiştirir?"
  bind:running={$on} onPhase={(phase) => phase === "overtime" && moderator.notify()} />
<StageTimer mode="up" layout="full" keys="global" />
// warning={5 * 60e3} danger={60e3} step={60e3} laps={false} controls={false} motion={false}
// labels={{ add: "+1 dk", overtime: "Süre doldu" }} format={(ms, phase) => …}`

type V = { mode: string; duration: number; warning: number; danger: number; step: string; laps: boolean; controls: boolean; keys: string; layout: string; title: string; motion: string };
const PHASE: Record<StagePhase, string> = { normal: "Akışta", warning: "Toparlama zamanı", danger: "Son dakika", overtime: "Süre aşıldı" };

export default function StageTimerDemo(props: { values: V }) {
  let $on = false
  let $phase: StagePhase = "normal"
  // a clock the demo can move forward: the real time plus a jump
  let jump = 0
  const now = () => Date.now() + jump
  return <div class="sc-stage">
    <div class="sc-row sc-row-between">
      <span sx={{ color: "muted", text: "sm" }}>{() => `HADİ Sahne · İstanbul · ${PHASE[$phase]}`}</span>
      <div class="sc-row">
        <Button size="sm" on:click={() => { $on = !$on }}>{() => ($on ? "Moderatör: durdur" : "Moderatör: başlat")}</Button>
        <Button size="sm" variant="primary" on:click={() => { $on = true; jump += Math.max(0, props.values.duration * 60e3 - 5 * 60e3 - 3e3) }}>Son 5 dakikaya atla</Button>
      </div>
    </div>
    {() => {
      const v = props.values
      return <div style={{ minHeight: v.layout === "full" ? "320px" : null, display: "grid" }}>
        <StageTimer mode={v.mode as "down"} duration={v.duration * 60e3} warning={v.warning ? v.warning * 60e3 : false} danger={v.danger ? v.danger * 60e3 : false}
          step={v.step === "off" ? false : Number(v.step) * 60e3} laps={v.laps} controls={v.controls} keys={v.keys === "off" ? false : v.keys as "self"}
          layout={v.layout as "card"} title={v.title || undefined} now={now} bind:running={$on}
          labels={{ add: v.step === "5" ? "+5 dk" : undefined }}
          motion={v.motion === "off" ? false : v.motion === "nopulse" ? { pulse: false } : true}
          onPhase={(p: StagePhase) => { $phase = p }} onReset={() => { jump = 0; $phase = "normal" }} />
      </div>
    }}
  </div>
}
