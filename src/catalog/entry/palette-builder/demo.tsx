// Showcase stage for PaletteBuilder: a brand palette from a base colour; every Playground option goes to the builder,
// the chosen colours are listed under it (what onChange gives).
import { signal } from "march";
import { PaletteBuilder, type Harmony, type PaletteMotion } from "march/components/entry/palette-builder";

export const code = `let $colors = []
<PaletteBuilder bind:value={$colors} base="#f2801f" mode="triadic" />
<PaletteBuilder mode="shades" count={9} prefix="brand" formats={["css"]} contrast="palette" />`

type V = { base: string; mode: string; count: number; modes: boolean; shuffle: boolean; editor: string; contrast: string; export: boolean; motion: string; hex: boolean }

export default function PaletteBuilderDemo(props: { values: V }) {
  const colors = signal<string[]>([])
  return <div class="sc-col">
    {() => {
      const v = props.values
      return <PaletteBuilder base={v.base} mode={v.mode as Harmony} count={v.count} modes={v.modes} shuffle={v.shuffle}
        editor={v.editor === "off" ? false : (v.editor as "picker" | "input")} contrast={v.contrast === "off" ? false : v.contrast === "palette" ? "palette" : true}
        export={v.export} motion={v.motion as PaletteMotion} hex={v.hex} onChange={(c) => colors.set(c)} aria-label="Marka paleti" />
    }}
    <p class="m-muted">{() => (colors().length ? colors().join("  ·  ") : "Palet hazırlanıyor…")}</p>
  </div>
}
