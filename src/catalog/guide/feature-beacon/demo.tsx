// Showcase stage for FeatureBeacon: a notes app's toolbar with two new features. Press a pulsing dot: the tip says
// what is new; "Anladım", Escape or a press outside closes it and the dot goes for good (here kept only on this page,
// with `seen`, so "Noktaları geri getir" can bring them back). The options change the dot's corner, the tip's side,
// the picture, "Daha fazla bilgi", hanging on a target instead of wrapping, and the pulse; the strip says the hooks.
import { FeatureBeacon } from "march/components/guide/feature-beacon"
import { Button } from "march/ui"

export const code = `<FeatureBeacon id="shared-folders" title="Paylaşılan klasörler" text="Bir klasörü birlikte düzenleyin."
  onLearnMore={openHelp}>
  <Button icon="lucide:folder">Klasörler</Button>
</FeatureBeacon>`

type V = { corner: string; placement: string; media: boolean; learnMore: boolean; target: boolean; motion: string }

// a small drawing for the tip's picture slot (no image file needed)
const picture = () => <svg viewBox="0 0 280 120" role="img" aria-label="Paylaşılan klasör çizimi" style={{ display: "block", width: "100%", height: "auto" }}>
  <rect width="280" height="120" fill="var(--m-surface-2)" />
  <path d="M86 38h40l10 10h58a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H86a8 8 0 0 1-8-8V46a8 8 0 0 1 8-8z" fill="var(--m-accent, var(--m-primary))" opacity=".85" />
  <circle cx="196" cy="40" r="14" fill="var(--m-cat-2)" /><circle cx="218" cy="52" r="12" fill="var(--m-cat-3)" />
</svg>

export default function FeatureBeaconDemo(props: { values: V }) {
  let $seen: string[] = []
  let $last = ""
  const seen = (id: string) => { $seen = [...$seen, id]; $last = `Görüldü: ${id}` }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Yanıp sönen noktaya bas"}</span>
    {() => {
      const v = props.values
      const more = v.learnMore ? () => { $last = "Yardım sayfası açılacaktı" } : undefined
      return <div sx={{ p: 4, gap: 3, radius: 3 }} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", minHeight: "14rem", alignContent: "flex-start", background: "var(--m-surface-2)" }}>
        <Button icon="lucide:file-text">Notlar</Button>
        <FeatureBeacon id="shared-folders" seen={() => $seen.includes("shared-folders")} onSeen={seen}
          corner={v.corner as "top-end"} placement={v.placement as "bottom-start"} motion={v.motion as "pulse"} onLearnMore={more}
          title="Paylaşılan klasörler" text="Bir klasöre kişi davet edin, notları birlikte düzenleyin." media={v.media ? picture : undefined}>
          <Button icon="lucide:folder">Klasörler</Button>
        </FeatureBeacon>
        <Button id="beacon-export" icon="lucide:download">Dışa aktar</Button>
        {v.target
          ? <FeatureBeacon id="pdf-export" target="#beacon-export" seen={() => $seen.includes("pdf-export")} onSeen={seen}
              corner={v.corner as "top-end"} placement={v.placement as "bottom-start"} motion={v.motion as "pulse"} onLearnMore={more}
              title="PDF olarak dışa aktar" text="Notlarınızı tek tıkla düzenli bir PDF'e çevirin." />
          : null}
        <div style={{ flexBasis: "100%" }} />
        <Button size="sm" variant="ghost" on:click={() => { $seen = []; $last = "Noktalar geri geldi" }}>Noktaları geri getir</Button>
      </div>
    }}
  </div>
}
