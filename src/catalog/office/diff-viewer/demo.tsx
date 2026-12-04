// Showcase stage for DiffViewer: three versions of a small shop module (or of its settings JSON). "Sonraki sürüm" moves
// the right side one version on: rows glide, new lines open. In review mode every change can be accepted or rejected
// and the text that comes out shows under the viewer. Every option of playground.ts applies.
import { DiffViewer, type DiffDecision } from "march/components/office/diff-viewer"
import { Button } from "march/components/actions/button"
import { CodeView } from "march/components/typography/code-view"
import { arrowRight } from "march/icons"

type Values = { source: string; view: string; review: boolean; wrap: boolean; ignoreWhitespace: boolean; granularity: string; minimap: boolean; lineNumbers: boolean; context: number; motion: string }

const CODE = [
  `// sepet.ts: sepetin toplamı
export function toplam(sepet) {
  let t = 0;
  for (const urun of sepet) {
    t += urun.fiyat * urun.adet;
  }
  return t;
}

export function kdv(tutar) {
  return tutar * 0.18;
}

export const PARA = "TRY";
export const ULKE = "TR";
export const DIL = "tr";
export const SURUM = 1;
`,
  `// sepet.ts: sepetin toplamı, indirimle
export function toplam(sepet, indirim = 0) {
  let t = 0;
  for (const urun of sepet) {
    t += urun.fiyat * urun.adet;
  }
  return t * (1 - indirim);
}

export function kdv(tutar) {
  return tutar * 0.20;
}

export const PARA = "TRY";
export const ULKE = "TR";
export const DIL = "tr";
export const SURUM = 2;
`,
  `// sepet.ts: sepetin toplamı, indirim ve kargo
export function toplam(sepet, indirim = 0, kargo = 0) {
  const ara = sepet.reduce((t, urun) => t + urun.fiyat * urun.adet, 0);
  return ara * (1 - indirim) + kargo;
}

export function kdv(tutar, oran = 0.20) {
  return tutar * oran;
}

export const PARA = "TRY";
export const ULKE = "TR";
export const DIL = "tr";
export const SURUM = 3;
export const KARGO_ESIGI = 750;
`,
]
const JSON_V = [
  { magaza: "Kadıköy", acik: true, saatler: { hafta: "09:00-21:00", pazar: "kapalı" }, odeme: ["nakit", "kart"], kargo: 49 },
  { magaza: "Kadıköy", acik: true, saatler: { hafta: "09:00-22:00", pazar: "11:00-18:00" }, odeme: ["nakit", "kart", "havale"], kargo: 49 },
  { magaza: "Kadıköy Moda", acik: true, saatler: { hafta: "09:00-22:00", pazar: "11:00-18:00" }, odeme: ["kart", "havale"], kargo: 0, kampanya: "Ücretsiz kargo" },
]

const motionOf = (m: string) => (m === "off" ? false : m === "soft" ? { duration: 520, easing: "out", stagger: 30 } : true)

export default function DiffViewerDemo(props: { values: Values }) {
  const v = props.values
  let $at = 1
  let $out = ""
  const versions = () => (v.source === "json" ? JSON_V : CODE)
  return <div class="sc-office">
    <div class="sc-office-bar">
      <Button size="sm" icon={arrowRight} on:click={() => { $at = $at >= 2 ? 1 : $at + 1; $out = "" }}>{() => ($at >= 2 ? "Baştan" : "Sonraki sürüm")}</Button>
      <span class="sc-office-note">{() => `Sürüm ${$at} → ${$at + 1}`}</span>
    </div>
    <DiffViewer before={() => versions()[$at - 1]} after={() => versions()[$at]} lang={() => (v.source === "json" ? "json" : "js")}
      view={v.view} review={v.review} wrap={v.wrap} ignoreWhitespace={v.ignoreWhitespace} granularity={v.granularity}
      minimap={v.minimap} lineNumbers={v.lineNumbers} context={v.context} motion={motionOf(v.motion)} height="380px"
      labels={{ before: `Sürüm ${$at}`, after: `Sürüm ${$at + 1}` }}
      onReview={(_d: Record<number, DiffDecision>, text: string) => { $out = text }} />
    {() => (v.review && $out ? <CodeView code={$out} lang={v.source === "json" ? "json" : "js"} label="İncelemeden çıkan metin" /> : null)}
  </div>
}
