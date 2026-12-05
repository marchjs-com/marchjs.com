// Showcase stage for FileExplorer: a team drive with folders, photos and documents. Open folders with a double click
// or Enter, go back with the path or Backspace, rename with F2, drag files onto a folder or a crumb. The options switch
// grid / list, the order, renaming, dragging, the toolbar and the motion; the strip says what the hooks reported.
import { FileExplorer, type FileItem } from "march/components/files/file-explorer"

export const code = `let $files: FileItem[] = [...]
<FileExplorer items={$files} bind:folder={$folder} onOpen={preview} onRename={rename} onMove={move} />`

type V = { view: string; sort: string; rename: boolean; drag: boolean; toolbar: boolean; motion: boolean }

const START: FileItem[] = [
  { id: "photos", name: "Fotoğraflar", folder: true },
  { id: "docs", name: "Belgeler", folder: true },
  { id: "trip", name: "Kapadokya gezisi", folder: true, parent: "photos" },
  { id: "p1", name: "balon-1.jpg", parent: "trip", size: 2_400_000, modified: "2026-10-04" },
  { id: "p2", name: "balon-2.jpg", parent: "trip", size: 2_100_000, modified: "2026-10-04" },
  { id: "p3", name: "gün-batımı.jpg", parent: "photos", size: 3_200_000, modified: "2026-09-18" },
  { id: "d1", name: "teklif.pdf", parent: "docs", size: 182_000, modified: "2026-11-20" },
  { id: "d2", name: "bütçe.csv", parent: "docs", size: 12_400, modified: "2026-12-01" },
  { id: "n1", name: "notlar.md", size: 2_300, modified: "2026-12-04" },
  { id: "n2", name: "app.tsx", size: 5_100, modified: "2026-12-05" },
  { id: "z1", name: "yedek.zip", size: 48_000_000, modified: "2026-11-02" },
]

export default function FileExplorerDemo(props: { values: V }) {
  let $files = START
  let $folder: string | null = null
  let $log = "Bir klasörü açın, F2 ile ad değiştirin, bir dosyayı klasöre sürükleyin"
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $log}</span>
    {() => {
      const v = props.values
      return <FileExplorer items={() => $files} bind:folder={$folder} view={v.view === "list" ? "list" : "grid"} sort={v.sort === "size" ? "size" : v.sort === "modified" ? "modified" : "name"}
        toolbar={v.toolbar} motion={v.motion}
        onOpen={(f: FileItem) => { $log = `Açıldı: ${f.name}` }}
        onRename={v.rename ? (f: FileItem, name: string) => { $files = $files.map((x) => (x.id === f.id ? { ...x, name } : x)); $log = `Ad değişti: ${name}` } : undefined}
        onMove={v.drag ? (ids: string[], to: string | null) => { $files = $files.map((x) => (ids.includes(x.id) ? { ...x, parent: to } : x)); $log = `${ids.length} öğe taşındı` } : undefined}
        onDelete={(ids: string[]) => { $files = $files.filter((x) => !ids.includes(x.id)); $log = `${ids.length} öğe silindi` }} />
    }}
  </div>
}
