// Showcase stage for FilePreview: pick a sample file (a note, JSON, a CSV table, code, a picture, unknown bytes) and see
// it previewed the right way. The options change the sample, the head with Download and the table's row count.
import { FilePreview } from "march/components/files/file-preview"
import { appUrl } from "march/base"

export const code = `<FilePreview file={$picked} />`

type V = { sample: string; header: boolean; download: boolean; rows: number }

const CSV = ["şehir,nüfus,plaka", "İstanbul,15655924,34", "Ankara,5803482,06", "İzmir,4479525,35", "Bursa,3214571,16", "Antalya,2696249,07", "Konya,2320241,42", "Adana,2270298,01", "Şanlıurfa,2213964,63"].join("\n")
const SAMPLES: Record<string, () => unknown> = {
  md: () => ({ name: "gezi-notları.md", text: "# Kapadokya\n\n- Balon turu 05:30\n- Göreme açık hava müzesi\n- Avanos'ta çömlek atölyesi\n" }),
  json: () => ({ name: "ayarlar.json", text: JSON.stringify({ tema: "gece", dil: "tr", bildirim: { eposta: true, anlık: false }, son: [3, 7, 9] }) }),
  csv: () => ({ name: "şehirler.csv", text: CSV }),
  code: () => ({ name: "sayac.tsx", text: "export function Counter() {\n  let $n = 0\n  return <Button on:click={() => $n++}>{$n}</Button>\n}\n" }),
  image: () => ({ name: "akşam.jpg", type: "image/jpeg", url: appUrl("media/dusk.jpg"), size: 182000 }),
  bin: () => ({ name: "veri.bin", bytes: new Uint8Array(Array.from({ length: 96 }, (_, i) => (i * 37) % 256)) }),
}

export default function FilePreviewDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <FilePreview file={(SAMPLES[v.sample] ?? SAMPLES.md)()} header={v.header} download={v.download} rows={v.rows} />
    }}
  </div>
}
