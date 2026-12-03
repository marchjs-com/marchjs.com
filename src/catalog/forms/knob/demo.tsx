// Showcase stage for Knob: a small synth voice. The first knob ("Kesim") takes every option; "Rezonans" and the
// bipolar "Pan" show the other looks. The line under them reads the three values.
import { Knob } from "march/components/forms/knob";
import type { ColorToken } from "march/theme";

export const code = `<Knob bind:value={$cutoff} label="Kesim" format={(v) => \`\${v}%\`} />
<Knob bind:value={$res} max={10} step={0.1} ticks={11} pointer="dot" label="Rezonans" />
<Knob bind:value={$pan} min={-1} max={1} step={0.05} bipolar size="sm" label="Pan"
  format={(v) => (v === 0 ? "C" : v < 0 ? \`L\${Math.round(-v * 100)}\` : \`R\${Math.round(v * 100)}\`)} />`

type V = { size: string; bipolar: boolean; ticks: number; pointer: string; drag: string; sweep: number; color: string; showValue: boolean; label: string }
const pan = (v: number): string => (Math.abs(v) < 0.005 ? "C" : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`)

export default function KnobDemo(props: { values: V }) {
  let $cutoff = 64
  let $res = 3.2
  let $pan = -0.25
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return <div class="sc-row sc-row-center" sx={{ gap: 6, p: 4 }}>
        <Knob value={$cutoff} onChange={(x: number) => { $cutoff = x }} size={v.size as "md"} bipolar={v.bipolar} ticks={v.ticks} pointer={v.pointer === "none" ? false : (v.pointer as "line")}
          drag={v.drag as "linear"} sweep={v.sweep} color={(v.color || undefined) as ColorToken | undefined} showValue={v.showValue} label={v.label || "Kesim"} format={(x: number) => `${x}%`} />
        <Knob value={$res} onChange={(x: number) => { $res = x }} max={10} step={0.1} ticks={11} pointer="dot" label="Rezonans" color={(v.color || undefined) as ColorToken | undefined} />
        <Knob value={$pan} onChange={(x: number) => { $pan = x }} min={-1} max={1} step={0.05} bipolar size="sm" label="Pan" format={pan} color={(v.color || undefined) as ColorToken | undefined} />
      </div>
    }}
    <span class="sc-demo-call">{() => `Kesim %${$cutoff} · rezonans ${$res} · pan ${pan($pan)} — sürükle, tekerlek, ok tuşları; çift tıklama sıfırlar.`}</span>
  </div>
}
