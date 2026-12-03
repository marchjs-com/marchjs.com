// Showcase stage for CaptionSettings: the panel beside a captioned picture. Both use the same storage key, so every
// change shows at once on the overlay (and on any CaptionOverlay or VideoPlayer of the site that reads it). Options:
// which controls, the preview and its text, the text colors offered, the reset button.
import { CaptionSettings } from "march/components/player/caption-settings"
import { CaptionOverlay } from "march/components/player/caption-overlay"
import { CONTROLS, PALETTES } from "./playground.ts"

export const code = `<CaptionSettings />   // the viewer's saved look: every CaptionOverlay with the same key follows
<CaptionSettings controls={["size", "color", "edge"]} preview="Merhaba!" reset={false} />
<CaptionSettings storageKey={false} value={$look} onChange={(p) => save(p)} />`

const TRACK = { lang: "tr", cues: [{ start: 0, end: 99, text: "Gün doğuyor; saat dokuzu gösteriyor." }, { start: 0, end: 99, text: "ECE: Görünüm sizin elinizde." }] }
type V = { controls: string; preview: boolean; sample: string; palette: string; reset: boolean }

export default function CaptionSettingsDemo(props: { values: V }) {
  return <div class="sc-row" style={{ alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", width: "100%" }}>
    <div sx={{ position: "relative", radius: 3, overflow: "hidden" }} style={{ aspectRatio: "16 / 9", flex: "1 1 18rem", maxWidth: "30rem", background: "radial-gradient(120% 90% at 20% 15%, #f6c177 0%, transparent 55%), linear-gradient(180deg, #2a3557, #0b1322)" }}>
      <CaptionOverlay track={TRACK} time={1} storageKey="sc-captions" motion={false} />
    </div>
    {() => {
      const v = props.values
      return <div style={{ flex: "1 1 18rem", maxWidth: "26rem" }}>
        <CaptionSettings storageKey="sc-captions" controls={CONTROLS[v.controls]} preview={v.preview ? v.sample || true : false}
          colors={PALETTES[v.palette]} reset={v.reset} />
      </div>
    }}
  </div>
}
