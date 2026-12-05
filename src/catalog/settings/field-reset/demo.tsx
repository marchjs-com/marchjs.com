// Showcase stage for FieldReset: the reading settings of an e-book app. Each field has its reset button beside it; it
// appears as soon as the value leaves its default (hover it: the tip says what the default is) and a press puts the
// default back with a short spin. With Undo on, a toast offers to take the reset back. The preview line follows the
// values. The options change the size, the spin, Undo and whether a hidden button keeps its room.
import { FieldReset } from "march/components/settings/field-reset"
import { Select } from "march/components/forms/select"
import { Slider } from "march/components/forms/slider"
import { Toggle } from "march/components/forms/toggle"

export const code = `<FieldReset bind:value={$theme} defaultValue="sepia" label="Tema" options={themes} />`

type V = { size: string; motion: string; undo: boolean; reserve: boolean }

const THEMES = [{ value: "paper", label: "Kâğıt" }, { value: "sepia", label: "Sepya" }, { value: "night", label: "Gece" }]
const FONTS = [{ value: "serif", label: "Tırnaklı" }, { value: "sans", label: "Tırnaksız" }, { value: "mono", label: "Eş aralıklı" }]
const LOOK: Record<string, { bg: string; fg: string }> = {
  paper: { bg: "var(--m-surface)", fg: "var(--m-text)" },
  sepia: { bg: "color-mix(in oklab, var(--m-brand-gold) 22%, var(--m-surface))", fg: "var(--m-text)" },
  night: { bg: "color-mix(in oklab, var(--m-text) 88%, var(--m-surface))", fg: "var(--m-surface)" },
}

export default function FieldResetDemo(props: { values: V }) {
  let $theme = "night"
  let $font = "serif"
  let $size = 21
  let $hyphens = false
  let $note = ""
  const row = { display: "grid", gridTemplateColumns: "8rem minmax(0, 1fr) auto", alignItems: "center", gap: "8px" }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $note || "Değişen alanların yanındaki ↺ düğmesi varsayılana döndürür"}</span>
    {() => {
      const v = props.values
      const done = (what: string) => () => { $note = `${what} varsayılana döndü` }
      return <div sx={{ flex: "col", gap: 2, p: 3 }} style={{ borderRadius: "12px", background: "var(--m-surface-2)", maxWidth: "34rem" }}>
        <div style={row}><span id="fr-theme">Tema</span><Select labelledby="fr-theme" options={THEMES} bind:value={$theme} />
          <FieldReset size={v.size as "xs"} motion={v.motion as "spin"} undo={v.undo} reserve={v.reserve} onReset={done("Tema")} bind:value={$theme} defaultValue="sepia" label="Tema" options={THEMES} /></div>
        <div style={row}><span id="fr-font">Yazı tipi</span><Select labelledby="fr-font" options={FONTS} bind:value={$font} />
          <FieldReset size={v.size as "xs"} motion={v.motion as "spin"} undo={v.undo} reserve={v.reserve} onReset={done("Yazı tipi")} bind:value={$font} defaultValue="serif" label="Yazı tipi" options={FONTS} /></div>
        <div style={row}><span id="fr-size">Boyut</span><Slider labelledby="fr-size" min={14} max={28} bind:value={$size} showValue />
          <FieldReset size={v.size as "xs"} motion={v.motion as "spin"} undo={v.undo} reserve={v.reserve} onReset={done("Boyut")} bind:value={$size} defaultValue={18} label="Boyut" format={(x: unknown) => `${x} pt`} /></div>
        <div style={row}><span id="fr-hy">Heceleme</span><Toggle labelledby="fr-hy" bind:value={$hyphens} />
          <FieldReset size={v.size as "xs"} motion={v.motion as "spin"} undo={v.undo} reserve={v.reserve} onReset={done("Heceleme")} bind:value={$hyphens} defaultValue={true} label="Heceleme" labels={{ on: "Açık", off: "Kapalı" }} /></div>
        <p style={() => ({ margin: 0, padding: "12px", borderRadius: "8px", background: LOOK[$theme].bg, color: LOOK[$theme].fg, fontSize: `${$size}px`,
          fontFamily: $font === "mono" ? "var(--m-font-mono)" : $font === "sans" ? "var(--m-font-sans, system-ui)" : "Georgia, serif", hyphens: $hyphens ? "auto" : "manual" })}>
          Uzun bir yolculuğun ilk sayfası.
        </p>
      </div>
    }}
  </div>
}
