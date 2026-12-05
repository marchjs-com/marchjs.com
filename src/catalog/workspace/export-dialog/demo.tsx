// Showcase stage for ExportDialog: a shop's order list with two orders picked and a "paid only" filter. "Dışa aktar"
// opens the window: format, which rows, which columns in which order (drag or Space + arrows), file name and
// separator, and the file's first rows as it will be written. With download off, the strip shows what onExport got.
import { signal } from "march";
import { ExportDialog, type ExportFile } from "march/components/workspace/export-dialog";
import { Button } from "march/components/actions/button";
import { ORDERS } from "./playground.ts";

export const code = `let $open = false
<Button on:click={() => $open = true}>Dışa aktar</Button>
<ExportDialog open={$open} onClose={() => $open = false} rows={orders} filtered={paid} selected={$picked}
  columns={[{ key: "no", label: "Sipariş" }, { key: "customer", label: "Müşteri" }, { key: "total", label: "Tutar" }]}
  defaults={{ filename: "siparisler", delimiter: ";", decimal: "," }} />`

type V = { format: string; formats: string; scopes: string; preview: number; delimiter: string; download: boolean; size: string; motion: string; labels: boolean }

// the columns: labels, a computed one (VAT included) and one that starts unticked
const COLUMNS = [
  { key: "no", label: "Sipariş no" },
  { key: "customer", label: "Müşteri" },
  { key: "city", label: "Şehir" },
  { key: "total", label: "Tutar (₺)" },
  { key: "vat", label: "KDV dahil (₺)", value: (r: { total: number }) => Math.round(r.total * 1.2 * 100) / 100 },
  { key: "paid", label: "Ödendi" },
  { key: "date", label: "Tarih", on: false },
]
const OWN = { title: "Siparişleri dışa aktar", export: "Dosyayı oluştur", summary: (r: number, c: number) => `${r} sipariş, ${c} alan` }

export default function ExportDialogDemo(props: { values: V }) {
  const open = signal(false)
  const said = signal("Seçili: 1042 ve 1045 · süzgeç: yalnız ödenenler")
  const paid = ORDERS.filter((o) => o.paid), picked = [ORDERS[1]!, ORDERS[4]!]
  return <div class="sc-stage">
    <div class="sc-row">
      <Button variant="primary" on:click={() => open.set(true)}>Dışa aktar</Button>
      <span class="sc-strip-label" aria-live="polite">{said}</span>
    </div>
    {() => {
      const v = props.values
      return <ExportDialog open={open} onClose={() => open.set(false)} rows={ORDERS} columns={COLUMNS}
        filtered={v.scopes === "all" ? undefined : paid} selected={v.scopes === "both" ? picked : undefined}
        formats={v.formats === "sheet" ? ["csv", "xlsx"] : v.formats === "data" ? ["json", "tsv"] : undefined}
        defaults={{ format: v.format as "csv", filename: "siparisler", delimiter: v.delimiter === ";" ? ";" : ",", decimal: v.delimiter === ";" ? "," : "." }}
        preview={v.preview ? v.preview : false} download={v.download}
        size={v.size as "lg"} motion={v.motion as "scale"} labels={v.labels ? OWN : undefined}
        onExport={(f: ExportFile) => said.set(`${f.name}: ${f.rows} satır, ${f.settings.columns.length} sütun (${typeof f.data === "string" ? `${f.data.length} karakter` : `${f.data.length} bayt`})`)} />
    }}
  </div>
}
