// Icons: the March set, icons by name, stroke / fill / RTL and the open-source packs (march/icons/<pack>), each in
// MarchIDE's example layout (the preview and the code that draws it). Pack icons load in the preview when its code
// imports them, so no icon data rides along with this page or the start-up.
import { ICONS } from "march/icons/catalog";
import type { IconDef } from "march/icons";
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

const ALL = Object.entries(ICONS) as [string, IconDef][];

const MARCH_SET_TSX = `import * as icons from "march/icons"
import type { IconDef } from "march/icons"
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
    <div class={"icons size-" + $size}>{() => shown().map(([name, d]) =>
      <Button variant="ghost" class="icon" icon={d} title={name} on:click={() => toast("import { " + name + " } from \\"march/icons\\"")}>{name}</Button>)}
    </div>
  </Stack>
}
`
const MARCH_SET_CSS = `.icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr)); gap: var(--m-space-1); }
/* a cell: the icon over its name, the name cut with … when long */
.icons .icon { flex-direction: column; justify-content: center; gap: 6px; block-size: auto; min-inline-size: 0; padding: var(--m-space-3) var(--m-space-1);
  color: var(--m-muted); font-size: var(--m-text-xs); font-weight: 400; white-space: nowrap; overflow: hidden; }
.icons .icon:hover { color: var(--m-text); }
.icons .icon > :last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; }
.icons .icon svg { color: var(--m-text); }
.size-md .icon svg { inline-size: 16px; block-size: 16px; }
.size-lg .icon svg { inline-size: 20px; block-size: 20px; }
.size-xl .icon svg { inline-size: 24px; block-size: 24px; }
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
const PACKS_TSX = `import * as lucide from "march/icons/lucide"
import * as tabler from "march/icons/tabler"
import * as phosphor from "march/icons/phosphor"
import * as heroicons from "march/icons/heroicons"
import * as material from "march/icons/material-symbols"
import * as remix from "march/icons/remix"
import type { IconDef } from "march/icons"
import { Button, Segmented, Stack, TextInput, toast } from "march/ui"

// a pack is a module of its own: each icon one export, only the ones a page imports go into its bundle
interface Pack { name: string; icons: Record<string, unknown> }
const PACKS: Record<string, Pack> = {
  lucide: { name: "Lucide", icons: lucide },
  tabler: { name: "Tabler", icons: tabler },
  phosphor: { name: "Phosphor", icons: phosphor },
  heroicons: { name: "Heroicons", icons: heroicons },
  "material-symbols": { name: "Material", icons: material },
  remix: { name: "Remix", icons: remix },
}
const iconsOf = (id: string): [string, IconDef][] =>
  Object.entries(PACKS[id]!.icons).filter(([, v]) => !!v && typeof v === "object" && "d" in v) as [string, IconDef][]

export function IconPacks() {
  let $pack = "lucide"
  let $q = ""
  const all = () => iconsOf($pack)
  const shown = () => all().filter(([name]) => name.toLowerCase().includes($q.toLowerCase())).slice(0, 48)
  return <Stack gap={3}>
    <Segmented bind:value={$pack} aria-label="Paket" options={Object.entries(PACKS).map(([id, p]) => ({ value: id, label: p.name }))} />
    <TextInput bind:value={$q} placeholder={all().length + " ikonda ara"} aria-label="Pakette ara" />
    <div class="icons size-lg">{() => shown().map(([name, d]) =>
      <Button variant="ghost" class="icon" icon={d} title={name} on:click={() => toast("import { " + name + " } from \\"march/icons/" + $pack + "\\"")}>{name}</Button>)}
    </div>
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
    <CodePanel id="paketler" step={4} title="Açık kaynak ikon paketleri" text={<p>Lucide, Tabler, Phosphor, Heroicons, Material Symbols, Remix ve daha fazlası: her paket <code>march/icons/&lt;paket&gt;</code> altında ayrı bir modüldür, her ikonu ayrı bir dışa aktarımdır. Pakete yalnız kullandığın ikonlar girer. Paket seç, ara, ikona tıkla: içe aktarma satırı görünür.</p>}>
      <div class="cp-tall"><ExampleIde label="İkon paketleri" files={[{ name: "IconPacks.tsx", code: PACKS_TSX }, { name: "icons.css", code: MARCH_SET_CSS }]} /></div>
    </CodePanel>
  </Section>
}
