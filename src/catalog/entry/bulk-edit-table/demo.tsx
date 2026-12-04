// Showcase stage for BulkEditTable: a stationery shop's price list. On load (and with "Excel'den örnek yapıştır") a block
// copied from a spreadsheet is pasted at the third row: Turkish numbers, a status by its label, two date forms, a yes /
// no word and one unreadable price, so the typed reading, the error summary, the change marks and a new row show at once.
import { signal } from "march";
import { BulkEditTable, type BulkEditApi, type BulkEditLabels } from "march/components/entry/bulk-edit-table";
import { Button } from "march/components/actions/button";
import { clipboard as clipboardIcon } from "march/icons";
import { ROWS, toSchema } from "./playground.ts";

export const code = `const Product = schema({
  name: { type: "text", label: "Ürün", required: true },
  price: { type: "money", label: "Fiyat", currency: "TRY", min: 0 },
  stock: { type: "int", label: "Stok", min: 0 },
  status: { type: "pick", label: "Durum", options: [{ value: "live", label: "Yayında" }, …] },
  launch: { type: "date", label: "Çıkış" },
  featured: { type: "bool", label: "Vitrinde" },
})
<BulkEditTable schema={Product} rows={$products}
  onSave={(rows, { added, updated, removed }) => api.products.saveMany({ added, updated, removed })} />
// Excel / Sheets: Ctrl+V · aralık: Shift+oklar ya da sürükle · Ctrl+D aşağı doldur · köşe tutamacı seri sürdürür
// tools={{ fill: false }} fillHandle={false} paste="csv" maxRows={500} decimal="," dateOrder="dmy" motion={false}`

// what a spreadsheet puts on the clipboard: tab-separated cells, one line per row
const SAMPLE = [
  ["Suluboya seti", "1.250", "15", "Yayında", "03/04/2026", "evet"],
  ["Cetvel 30 cm", "24,90", "60", "yayinda", "2026-03-15", "hayır"],
  ["Pastel boya", "on iki", "30", "Taslak", "15.05.2026", "x"],
].map((r) => r.join("\t")).join("\n");

const SHOP: Partial<BulkEditLabels> = {
  add: "Ürün ekle", remove: "Ürünleri sil", save: "Fiyatları kaydet", nextError: "Sorunlu hücreye git",
  errors: (n: number) => `${n} üründe sorun var`, rows: (n: number) => `${n} ürün`, empty: "Listeye Excel'den ürün yapıştırın",
};

type V = { schema: string; rows: string; rowHeight: number; tools: string; fillHandle: boolean; dirtyMarks: boolean; paste: string; grow: boolean; maxRows: number; decimal: string; dateOrder: string; columnMenu: boolean; motion: string; labels: boolean };
const parse = (json: string): Record<string, unknown>[] => { try { const x = JSON.parse(json || ROWS); return Array.isArray(x) ? x : [] } catch { return [] } };

export default function BulkEditTableDemo(props: { values: V }) {
  const saved = signal("Henüz kaydedilmedi.")
  return <div class="sc-stage">
    {() => {
      const v = props.values
      let api: BulkEditApi | undefined
      const sample = () => { if (!api) return; api.select(2, 0); api.paste(SAMPLE); api.grid().focus() }
      return <div class="sc-col">
        <div class="sc-row">
          <Button size="sm" icon={clipboardIcon} on:click={sample}>Excel'den örnek yapıştır</Button>
        </div>
        <BulkEditTable schema={toSchema(v.schema)} rows={parse(v.rows)} height={340} label="Fiyat listesi"
          rowHeight={v.rowHeight}
          tools={v.tools === "off" ? false : v.tools === "lean" ? { fill: false, duplicate: false, undo: false } : true}
          fillHandle={v.fillHandle} dirtyMarks={v.dirtyMarks}
          paste={v.paste === "off" ? false : v.paste === "auto" ? true : (v.paste as "tsv" | "csv")}
          grow={v.grow} maxRows={v.maxRows || undefined}
          decimal={v.decimal as "," | "."} dateOrder={v.dateOrder as "dmy" | "mdy"}
          columnMenu={v.columnMenu}
          motion={v.motion === "off" ? false : v.motion === "calm" ? { removed: false, error: false } : true}
          labels={v.labels ? SHOP : undefined}
          api={(a: BulkEditApi) => { api = a; sample() }}
          onSave={(_rows: unknown[], ch: { added: unknown[]; updated: unknown[]; removed: unknown[] }) => saved.set(`Kaydedildi: ${ch.updated.length} güncellendi, ${ch.added.length} eklendi, ${ch.removed.length} silindi.`)} />
        <p class="m-muted">{() => saved()}</p>
        <p class="m-muted">{() => (props.values.motion === "off"
          ? "Hareket kapalı: eklenen ve silinen satırlar, hatalı hücreler anında değişir."
          : "Hareket açık: eklenen satırlar kayarak gelir, silinenler kayarak çıkar, hatalı hücre sallanır, “Sonraki hata” hücreyi büyütüp gösterir.")}</p>
      </div>
    }}
  </div>
}
