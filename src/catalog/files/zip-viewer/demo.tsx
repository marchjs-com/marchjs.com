// Showcase stage for ZipViewer: a project archive made in this page (a stored zip, no download). Open "src", open a
// file to see it previewed, come back to the archive. The options switch the listing between list and grid and turn
// the preview off.
import { ZipViewer } from "march/components/files/zip-viewer"

export const code = `<ZipViewer src={$file} name={$file.name} />`

type V = { view: string; preview: boolean }
// a small stored zip written in code (no library, no file to download)
function makeZip(files: [string, string][]): Uint8Array {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], central: Uint8Array[] = []
  let offset = 0
  const le = (n: number, w: number) => { const a = new Uint8Array(w); for (let i = 0; i < w; i++) a[i] = (n >>> (8 * i)) & 255; return a }
  const date = ((2026 - 1980) << 9) | (12 << 5) | 5, time = 10 << 11
  for (const [name, text] of files) {
    const raw = enc.encode(text), nm = enc.encode(name)
    const local = [le(0x04034b50, 4), le(20, 2), le(0, 2), le(0, 2), le(time, 2), le(date, 2), le(0, 4), le(raw.length, 4), le(raw.length, 4), le(nm.length, 2), le(0, 2), nm, raw]
    central.push(le(0x02014b50, 4), le(20, 2), le(20, 2), le(0, 2), le(0, 2), le(time, 2), le(date, 2), le(0, 4), le(raw.length, 4), le(raw.length, 4), le(nm.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(offset, 4), nm)
    for (const p of local) { parts.push(p); offset += p.length }
  }
  const cdSize = central.reduce((s, p) => s + p.length, 0)
  const all = [...parts, ...central, le(0x06054b50, 4), le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(cdSize, 4), le(offset, 4), le(0, 2)]
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0))
  let at = 0
  for (const p of all) { out.set(p, at); at += p.length }
  return out
}

const ARCHIVE = makeZip([
  ["README.md", "# Gezi uygulaması\n\nMarch ile yapıldı.\n"],
  ["src/app.tsx", "export default function App() {\n  return <h1>Merhaba</h1>\n}\n"],
  ["src/ayarlar.json", JSON.stringify({ dil: "tr", tema: "gece" }, null, 2)],
  ["veri/şehirler.csv", "şehir,plaka\nİzmir,35\nAnkara,06\n"],
])

export default function ZipViewerDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <ZipViewer src={ARCHIVE} name="gezi-projesi.zip" view={v.view === "grid" ? "grid" : "list"} preview={v.preview} />
    }}
  </div>
}
