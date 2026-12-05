// Showcase stage for PrintPreview: an invoice laid out on paper. Change the paper, the orientation and the margins in
// the bar or the options, add a header and page numbers, then press Print: exactly these sheets are printed.
import { PrintPreview, type PaperSize, type PrintMargins } from "march/components/files/print-preview"
import { effect } from "march"

export const code = `<PrintPreview paper="a4" title="Fatura 2026-042" header={(p, n) => "HADİ Bilişim"}>
  <Invoice />
</PrintPreview>`

type V = { paper: string; orientation: string; margins: string; header: boolean; controls: boolean }

const ROWS = Array.from({ length: 34 }, (_, i) => ({ n: i + 1, item: ["Tasarım saati", "Geliştirme saati", "Barındırma (ay)", "Destek paketi"][i % 4], qty: (i % 3) + 1, price: [850, 1200, 400, 2500][i % 4] }))

function Invoice() {
  const total = ROWS.reduce((s, r) => s + r.qty * r.price, 0)
  return <div sx={{ flex: "col", gap: 2 }} style={{ fontSize: "12px", color: "black" }}>
    <div sx={{ flex: "row" }} style={{ justifyContent: "space-between" }}>
      <strong style={{ fontSize: "20px" }}>FATURA</strong>
      <span>No 2026-042 · 5 Aralık 2026</span>
    </div>
    <p>Alıcı: Deniz Yazılım Ltd. · İzmir</p>
    {ROWS.map((r) => <div sx={{ flex: "row", gap: 2 }} style={{ borderBottom: "1px solid #ddd", padding: "4px 0" }}>
      <span style={{ width: "2rem" }}>{r.n}</span><span style={{ flex: "1" }}>{r.item}</span><span>{r.qty} × {r.price} ₺</span>
    </div>)}
    <strong style={{ alignSelf: "flex-end", fontSize: "16px" }}>Toplam: {total.toLocaleString("tr-TR")} ₺</strong>
  </div>
}

export default function PrintPreviewDemo(props: { values: V }) {
  // the bar inside the preview writes these back (bind:); the options set them too
  let $paper: PaperSize = "a4"
  let $orientation: "portrait" | "landscape" = "portrait"
  let $margins: PrintMargins = "normal"
  effect(() => { const v = props.values; $paper = v.paper as PaperSize; $orientation = v.orientation === "landscape" ? "landscape" : "portrait"; $margins = v.margins as PrintMargins })
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <PrintPreview bind:paper={$paper} bind:orientation={$orientation} bind:margins={$margins} controls={v.controls} title="Fatura 2026-042"
        header={v.header ? () => "HADİ Bilişim · Fatura 2026-042" : undefined}>
        <Invoice />
      </PrintPreview>
    }}
  </div>
}
