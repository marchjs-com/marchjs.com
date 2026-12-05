// Showcase stage for Spoiler: a series review with the twist hidden, and a hidden still. The options change the cover,
// hiding again and motion; the strip says whether the reader has looked.
import { Spoiler } from "march/components/text/spoiler";

export const code = `<p>Finalde <Spoiler>kahraman kendi babasıyla karşılaşıyor</Spoiler>.</p>
<p>Cevap: <Spoiler variant="bar" hideAgain>42</Spoiler></p>`

type V = { variant: string; hideAgain: boolean; block: boolean; motion: boolean }

export default function SpoilerDemo(props: { values: V }) {
  let $seen = false
  return <div class="sc-col" sx={{ gap: 3 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($seen ? "Sürprizi gördünüz" : "Sürpriz henüz gizli")}</span>
    {() => {
      const v = props.values
      return <div sx={{ flex: "col", gap: 3, p: 3 }} style={{ maxWidth: "40rem", lineHeight: "1.8" }}>
        <p>Üçüncü sezon yavaş başlıyor ama son bölümde <Spoiler variant={v.variant as "blur"} hideAgain={v.hideAgain} motion={v.motion}
          onRevealedChange={(r) => { $seen = r }}>dedektifin aslında kardeşini aradığı</Spoiler> ortaya çıkınca her şey yerine oturuyor.</p>
        {v.block ? <Spoiler block variant={v.variant as "blur"} hideAgain={v.hideAgain} motion={v.motion} labels={{ hint: "Son sahne: görmek için dokunun" }}>
          <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
            <strong>Son sahne</strong>
            <p>Yağmurlu iskelede iki kardeş yıllar sonra karşılaşır; kamera yavaşça denize döner.</p>
          </div>
        </Spoiler> : null}
      </div>
    }}
  </div>
}
