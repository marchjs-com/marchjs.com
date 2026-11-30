// Icons: the March set, open-source icon packs (march/icons/<pack>), icons by name, stroke / fill / RTL.
// The March gallery reads the catalog (one separate module); pack galleries fetch JSON (dist/icon-packs) only when a
// pack is opened, so no icon data rides along with this page or the start-up.
import { ICONS } from "march/icons/catalog";
import { Icon, type IconDef } from "march/icons";
import { registerIconPack } from "march/icons/packs";
import { SearchBox, toast, Segmented, RadioGroup } from "march/ui";
import { onCleanup, effect } from "march";
// the window of core/virtual.ts (windowRange), inlined: importing that module from this page changes which pages share
// it, and the build's chunk packer then regroups unrelated pages under the 10 KB floor
const windowRange = ({ count, scrollTop = 0, height, rowHeight, overscan = 6 }: { count: number; scrollTop?: number; height: number; rowHeight: number; overscan?: number }) => { const first = Math.min(count, Math.floor(Math.max(0, scrollTop) / rowHeight)); const start = Math.max(0, first - overscan); const end = Math.min(count, first + Math.ceil(height / rowHeight) + 1 + overscan); return { start, end } };
import { Demo, Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { loadIndex, loadNames, loadPack, toDef, importLine, type PackInfo, type PackData } from "../icon-packs.ts";

const ALL = Object.entries(ICONS) as [string, IconDef][];

const MARCH_SET_TSX = `import * as icons from "march/icons"
import { Icon, type IconDef } from "march/icons"
import { Button, Segmented, Stack, TextInput, toast } from "march/ui"

// every March icon: the module's exports that are icon definitions (a name and its paths)
const ALL = Object.entries(icons).filter(([, v]) => !!v && typeof v === "object" && "d" in v) as [string, IconDef][]

export function MarchIcons() {
  let $q = ""
  let $size = "lg"
  const shown = () => ALL.filter(([name]) => name.toLowerCase().includes($q.toLowerCase())).slice(0, 48)
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <TextInput bind:value={$q} placeholder={ALL.length + " ikonda ara"} aria-label="İkon ara" />
      <Segmented bind:value={$size} aria-label="Boyut" options={[{ value: "md", label: "16" }, { value: "lg", label: "20" }, { value: "xl", label: "24" }]} />
    </Stack>
    <div class="icons">{() => shown().map(([name, d]) =>
      <Button variant="ghost" class="icon" title={name} on:click={() => toast("import { " + name + " } from \\"march/icons\\"")}>
        <Icon of={d} size={$size as "md" | "lg" | "xl"} /><small>{name}</small>
      </Button>)}
    </div>
  </Stack>
}
`
const MARCH_SET_CSS = `.icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr)); gap: var(--m-space-1); }
.icons .icon { display: flex; flex-direction: column; align-items: center; gap: 4px; block-size: auto; min-block-size: 4.5rem; padding: var(--m-space-2); }
.icons .icon small { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; color: var(--m-muted); font-size: var(--m-text-xs); }
`
const BY_NAME_TSX = `import { Button, Stack } from "march/ui"

// "pack:name" picks an icon from a pack by its name: the compiler turns it into an import from march/icons/<pack>,
// so only that icon goes into the bundle. A name without a prefix is a March icon.
export function ByName() {
  return <Stack direction="row" gap={2} wrap>
    <Button icon="lucide:rocket" variant="primary">Başlat</Button>
    <Button icon="tabler:chart-bar" variant="secondary">Rapor</Button>
    <Button icon="phosphor:planet" variant="secondary">Keşfet</Button>
    <Button icon="material-symbols:bolt" variant="ghost">Hızlı</Button>
    <Button icon="heroicons:heart" variant="ghost">Beğen</Button>
    <Button icon="user" variant="ghost">Profil</Button>
  </Stack>
}
`
const RTL_TSX = `import { Icon, type IconDef } from "march/icons"
import { arrowLeft as lucide, undo2 } from "march/icons/lucide"
import { arrowLeft as tabler } from "march/icons/tabler"
import { arrowLeft as heroicons } from "march/icons/heroicons"
import { arrowLeft as phosphor } from "march/icons/phosphor"
import { arrowBack } from "march/icons/material-symbols"
import { arrowLeftLine } from "march/icons/remix"
import { Stack } from "march/ui"

// each pack draws on its own grid, stroke width or fill; colour comes from currentColor, size from size
const SET: [string, IconDef][] = [
  ["Lucide", lucide], ["Tabler", tabler], ["Heroicons", heroicons], ["Phosphor", phosphor],
  ["Material", arrowBack], ["Remix", arrowLeftLine], ["Lucide undo", undo2],
]

export function StrokeFillRtl() {
  return <Stack gap={3}>
    {(["ltr", "rtl"] as const).map((dir) => <div class="row" dir={dir}>
      <strong>{dir === "ltr" ? "Soldan sağa" : "Sağdan sola"}</strong>
      {SET.map(([name, d]) => <span class="cell"><Icon of={d} size="xl" label={name} /><small>{name}</small></span>)}
    </div>)}
  </Stack>
}
`
const RTL_CSS = `.row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-3); padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-3); }
.row strong { min-inline-size: 7rem; font-size: var(--m-text-sm); }
.cell { display: grid; justify-items: center; gap: 4px; }
.cell small { color: var(--m-muted); font-size: var(--m-text-xs); }
`

type Size = "md" | "lg" | "xl";
const SIZES = [{ value: "md", label: "16" }, { value: "lg", label: "20" }, { value: "xl", label: "24" }];

function copy(text: string, what: string): void {
  void navigator.clipboard?.writeText(text);
  toast(`${what} kopyalandı`, { kind: "success" });
}

// the showcase's packs answer <Icon name="pack:…"> from the same gallery data (an app registers march/icons/<pack>/pack)
let registered = false;
function registerGalleryPacks(list: PackInfo[]): void {
  if (registered) return;
  registered = true;
  for (const p of list) if (p.id !== "march") registerIconPack({
    id: p.id, name: p.name, license: p.license, viewBox: p.vb, mode: p.mode, count: p.count,
    resolve: (n) => loadPack(p.id).then((d) => { const r = d.icons.find((x) => x[0] === n); return r ? toDef(d, r[0], r[2], r[3], r[4]) : undefined }),
  });
}

/**
 * Virtual icon grid: only the rows in view (+ overscan) exist; the rest is the scroll height. Columns follow the width.
 * cell(i) draws item i; the grid asks again when count changes.
 */
function IconGrid(props: { count: () => number; cell: (i: number) => unknown; label: string; empty: string }) {
  const ROW = 92, MIN = 104;
  let $top = 0
  let $height = 420
  let $cols = 6
  let ro: ResizeObserver | null = null
  onCleanup(() => ro?.disconnect())
  const rows = () => Math.ceil(props.count() / $cols)
  const win = () => windowRange({ count: rows(), scrollTop: $top, height: $height, rowHeight: ROW, overscan: 3 })
  const fit = (el: HTMLElement) => { $cols = Math.max(2, Math.floor(el.clientWidth / MIN)); $height = el.clientHeight || 420 }
  return <div class="sc-igrid" role="list" aria-label={props.label} tabindex="0"
    ref={(el: HTMLElement) => { queueMicrotask(() => fit(el)); if (typeof ResizeObserver === "function") { ro = new ResizeObserver(() => fit(el)); ro.observe(el) } }}
    on:scroll={(e: Event) => { $top = (e.currentTarget as HTMLElement).scrollTop }}>
    {() => props.count() === 0 ? <p class="sc-igrid-empty">{props.empty}</p> : null}
    <div class="sc-igrid-space" style={() => ({ "block-size": `${rows() * ROW}px` })}>
      {() => {
        const w = win(), cols = $cols, out: unknown[] = []
        for (let r = w.start; r < w.end; r++) {
          const cells: unknown[] = []
          for (let c = 0; c < cols; c++) { const i = r * cols + c; if (i < props.count()) cells.push(props.cell(i)) }
          out.push(<div class="sc-igrid-row" role="presentation" style={{ "inset-block-start": `${r * ROW}px`, "grid-template-columns": `repeat(${cols}, minmax(0, 1fr))` }}>{cells}</div>)
        }
        return out
      }}
    </div>
  </div>
}


function PackGallery() {
  let $packs: PackInfo[] = []
  let $pack = "lucide"
  let $q = ""
  let $size = "lg"
  let $data: Record<string, PackData> = {}
  let $names: Record<string, string[]> | null = null
  let $failed = false
  void loadIndex().then((l) => { $packs = l; registerGalleryPacks(l) }, () => { $failed = true })
  const want = (id: string) => { if (!$data[id]) void loadPack(id).then((d) => { $data = { ...$data, [id]: d } }, () => { $failed = true }) }
  // search runs over every pack's names (one small file); a pack's drawings load when one of its icons is in view
  const searching = () => $q.trim().length > 0 || $pack === "all"
  const needNames = () => { if (searching() && !$names) void loadNames().then((n) => { $names = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.split(" ")])) }) }
  const hits = (): [string, number][] => {
    needNames()
    const q = $q.trim().toLowerCase()
    if (!searching()) { want($pack); return Array.from({ length: $packs.find((p) => p.id === $pack)?.count ?? 0 }, (_, i) => [$pack, i]) }
    const names = $names
    if (!names) return []
    const out: [string, number][] = []
    for (const [id, list] of Object.entries(names)) {
      if ($pack !== "all" && id !== $pack) continue
      list.forEach((n, i) => { if (!q || n.includes(q)) out.push([id, i]) })
    }
    return out
  }
  let $list: [string, number][] = []
  effect(() => { $list = hits() })
  const info = () => $packs.find((p) => p.id === $pack)
  const sample = (p: PackInfo) => <span class="sc-pack-prev">{p.samples.map((s) => <Icon of={toDef(p, s[0], s[1], s[2], s[3])} size="lg" />)}</span>
  const total = () => $packs.reduce((s, x) => s + x.count, 0).toLocaleString("tr-TR")
  // a visual picker: each pack as a card with three of its icons, its icon count and license
  const options = () => [
    { value: "all", label: "Tümü", hint: `${total()} ikon`, icon: <span class="sc-pack-prev">{$packs.slice(1, 4).map((p) => p.samples[0] ? <Icon of={toDef(p, ...p.samples[0])} size="lg" /> : null)}</span> },
    ...$packs.map((p) => ({ value: p.id, label: p.name, hint: `${p.count.toLocaleString("tr-TR")} ikon · ${p.license}`, icon: sample(p) })),
  ]
  const cell = (i: number) => {
    const [id, n] = $list[i]!
    const d = $data[id]
    if (!d) { want(id); return <span class="sc-igrid-cell is-loading" role="listitem" aria-hidden="true" /> }
    const r = d.icons[n]
    if (!r) return null
    return <button type="button" class="sc-igrid-cell" role="listitem" title={`${id}:${r[0]}`}
      on:click={() => copy(importLine(id, r[1], $size), `${r[1]} (${id}, size="${$size}")`)}>
      <Icon of={toDef(d, r[0], r[2], r[3], r[4])} size={$size as Size} />
      <span>{r[0]}</span>
      {$pack === "all" ? <small>{id}</small> : null}
    </button>
  }
  return <Demo wide title="İkon paketleri" desc="Açık kaynak ikon setleri: paket seç, tüm paketlerde ara, ikona tıkla; doğru içe aktarma satırı kopyalanır. Izgara sanal: binlerce ikonun yalnız görünenleri çizilir."
    code={`// one icon, one export: only what you import is bundled
import { Icon } from "march/icons"
import { rocket } from "march/icons/lucide"
import { chartBar } from "march/icons/tabler"

<Icon of={rocket} size="lg" />
<Button icon={chartBar}>Rapor</Button>

// add another set (downloaded from its official package, license included)
// march icons add phosphor remix`}>
    <div class="sc-options sc-pack-pick">
      {() => $packs.length
        ? <RadioGroup variant="card" inline bind:value={$pack} aria-label="Paket" options={options()} />
        : <p class="sc-igrid-empty">{$failed ? "Paket listesi yüklenemedi." : "Paketler yükleniyor…"}</p>}
    </div>
    <div class="sc-row sc-row-between sc-options">
      <SearchBox bind:value={$q} placeholder={$pack === "all" ? "Tüm paketlerde ara (ör. arrow)" : "Pakette ara"} />
      <Segmented bind:value={$size} aria-label="Boyut" options={SIZES} />
    </div>
    <div class="sc-pack-info" aria-live="polite">
      {() => {
        const p = info()
        if ($pack === "all" || !p) return <span>{`${total()} ikon, ${$packs.length} paket`}{$q ? ` · ${$list.length.toLocaleString("tr-TR")} sonuç` : ""}</span>
        return [
          <strong>{p.name}</strong>,
          <span class="sc-pack-lic">{p.license}</span>,
          <span>{`${p.count.toLocaleString("tr-TR")} ikon`}</span>,
          <span>{p.mode === "stroke" ? `çizgi (${p.sw ?? 1.75} px)` : "dolgu"}</span>,
          p.version ? <span>{`v${p.version}`}</span> : null,
          $q ? <span>{`${$list.length.toLocaleString("tr-TR")} sonuç`}</span> : null,
          <a href={p.home} target="_blank" rel="noopener">{p.home.replace(/^https:\/\//, "")}</a>,
        ]
      }}
    </div>
    <IconGrid count={() => $list.length} cell={cell} label="İkonlar" empty={$failed ? "Yüklenemedi." : $names || !searching() ? "Sonuç yok." : "Aranıyor…"} />
    <p class="sc-pack-note">Her paket kendi lisans metniyle gelir (<code>march/icons/&lt;paket&gt;/LICENSE</code>). Marka ikonları (Simple Icons) markalarının sahiplerine aittir.</p>
  </Demo>
}



export default function Icons() {
  return <Section kicker="Temel" title="İkonlar" lead={`${ALL.length} özgün ikon ve isteğe bağlı açık kaynak ikon paketleri (Lucide, Tabler, Heroicons, Phosphor, Feather, Material Symbols, Remix, Bootstrap, Simple Icons). Her ikon ayrı dışa aktarım: yalnız kullanılan pakete girer. SVG createElementNS ile üretilir (innerHTML yok), rengi ve boyutu metinden alır.`}>
    <CodePanel id="march-seti" step={1} title="March'ın ikonları" text={<p>March kendi ikon setiyle gelir; her ikon <code>march/icons</code>'tan ayrı bir dışa aktarımdır, yalnız kullandığın ikon pakete girer. <code>&lt;Icon of=…&gt;</code> ikonu çizer: renk metinden (<code>currentColor</code>), boyut <code>size</code>'dan gelir; SVG <code>createElementNS</code> ile üretilir, <code>innerHTML</code> yok. Ara, boyut seç, ikona tıkla: içe aktarma satırı görünür.</p>}>
      <ExampleIde label="March ikonları" files={[{ name: "MarchIcons.tsx", code: MARCH_SET_TSX }, { name: "icons.css", code: MARCH_SET_CSS }]} />
    </CodePanel>
    <CodePanel id="isimle" step={2} title="Adıyla ikon: paket:ad" text={<p>Bir ikon prop'una <code>"paket:ad"</code> yazmak yeter: <code>icon="lucide:rocket"</code>. Derleyici bunu <code>march/icons/lucide</code>'dan bir içe aktarmaya çevirir, böylece pakete yalnız o ikon girer. Öneksiz bir ad (<code>"user"</code>) March'ın kendi ikonudur. Adı çalışma anında gelen ikonlar için <code>registerIconPack</code> ile bir paket kaydedilir ve <code>icon("paket:ad")</code> kullanılır.</p>}>
      <ExampleIde label="Adıyla ikon" files={[{ name: "ByName.tsx", code: BY_NAME_TSX }]} />
    </CodePanel>
    <CodePanel id="cizgi-dolgu" step={3} title="Çizgi, dolgu ve sağdan sola" text={<p>Her paket kendi ızgarası, çizgi kalınlığı ya da dolgusuyla çizilir. Yön bildiren ikonlar (ok, geri, geri al) sağdan sola metinde kendiliğinden aynalanır: aynı kod, <code>dir="rtl"</code> içinde ters yönü gösterir.</p>}>
      <ExampleIde label="Çizgi, dolgu ve sağdan sola" files={[{ name: "StrokeFillRtl.tsx", code: RTL_TSX }, { name: "row.css", code: RTL_CSS }]} />
    </CodePanel>
    <PackGallery />
  </Section>
}
