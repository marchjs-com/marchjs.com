// Showcase stage for ImportWizard: a CRM's "import contacts" screen. A sample file is already read (pick another in
// the options): the columns are matched by name, a bad e-mail and an impossible date wait in the review table to be
// fixed in place, and the import runs with a progress bar. The strip under it shows what the app received.
import { signal } from "march";
import { ImportWizard } from "march/components/workspace/import-wizard";
import { Contact, SAMPLES } from "./playground.ts";

export const code = `const Contact = schema({
  name: { type: "text", label: "Ad soyad", required: true },
  email: { type: "email", label: "E-posta", required: true },
  city: { type: "pick", label: "Şehir", options: ["İstanbul", "Ankara", "İzmir"] },
  born: { type: "date", label: "Doğum tarihi" },
})
<ImportWizard schema={Contact} onImport={async (rows, { onProgress }) => {
  for (let i = 0; i < rows.length; i += 50) { await api.contacts.createMany(rows.slice(i, i + 50)); onProgress(i + 50, rows.length) }
}} />`

type V = { sample: string; header: string; excel: boolean; paste: boolean; skipInvalid: boolean; decimal: string; motion: string; labels: boolean }

const OWN = {
  steps: { upload: "Dosya", map: "Sütunlar", review: "Kontrol", import: "Aktar" },
  drop: "Kişi listesini buraya bırakın (CSV ya da Excel)",
  importButton: (n: number) => `${n} kişiyi rehbere ekle`,
  done: (a: number, s: number) => `${a} kişi eklendi${s ? `, ${s} kişi atlandı` : ""}.`,
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function ImportWizardDemo(props: { values: V }) {
  const got = signal("Henüz bir şey içe aktarılmadı.")
  return <div class="sc-stage">
    {() => {
      const v = props.values
      return <ImportWizard schema={Contact} data={v.sample === "none" ? undefined : SAMPLES[v.sample]}
        header={v.header === "yes" ? true : v.header === "no" ? false : "auto"} excel={v.excel} paste={v.paste}
        skipInvalid={v.skipInvalid} decimal={v.decimal === "," ? "," : "."} height={260}
        motion={v.motion === "none" ? "none" : v.motion === "fade" ? "fade" : "slide"}
        labels={v.labels ? OWN : undefined}
        onImport={async (rows, ctx) => {
          // a pretend server: ten small batches, each reported to the progress bar
          for (let i = 1; i <= 10; i++) { await wait(90); ctx.onProgress(i, 10) }
          got.set(`Uygulamaya gelen: ${rows.length} kayıt (${rows.map((r) => r.name).join(", ")}); atlanan: ${ctx.skipped}.`)
        }} />
    }}
    <span class="sc-strip-label" aria-live="polite">{got}</span>
  </div>
}
