// Layout: the layout components' pages, and the Grid's last row (default / fill="stretch" / fill="last" / balance) as two
// examples in MarchIDE's example layout (the preview and its code) on one page.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/layout.ts";
import { ComponentDemo } from "../component-demo.tsx";
import "./layout.css";

const GRID_LIVE_TSX = `import { Badge, Field, Grid, Segmented, Slider, Stack } from "march/ui"

const MODES = [
  { value: "default", label: "Varsayılan" },
  { value: "stretch", label: "fill=stretch" },
  { value: "last", label: "fill=last" },
  { value: "balance", label: "balance" },
  { value: "both", label: "balance + stretch" },
]

function Tile(props: { n: number }) {
  return <div class="tile"><Badge tone="primary">{props.n}</Badge><span>Kart {props.n}</span></div>
}

export function GridLastRow() {
  let $mode = "stretch"
  let $cols = "5"
  let $count = 7
  let $width = 100
  const grid = () => {
    const cols = Number($cols), items = Array.from({ length: $count }, (_, i) => <Tile n={i + 1} />)
    if ($mode === "default") return <Grid cols={cols} gap={3}>{items}</Grid>
    if ($mode === "stretch") return <Grid cols={cols} gap={3} fill="stretch">{items}</Grid>
    if ($mode === "last") return <Grid cols={cols} gap={3} fill="last">{items}</Grid>
    if ($mode === "balance") return <Grid cols={cols} gap={3} balance>{items}</Grid>
    return <Grid cols={cols} gap={3} balance fill="stretch">{items}</Grid>
  }
  return <Stack gap={3}>
    <Segmented bind:value={$mode} aria-label="Son satır" options={MODES} />
    <Segmented bind:value={$cols} aria-label="Sütun" options={["2", "3", "4", "5", "6"].map((v) => ({ value: v, label: v + " sütun" }))} />
    <Field label={"Kart sayısı: " + $count}><Slider bind:value={$count} min={1} max={16} /></Field>
    <Field label={"Kapsayıcı genişliği: %" + $width}><Slider bind:value={$width} min={30} max={100} step={10} /></Field>
    <div class={"frame w-" + $width}>{grid}</div>
  </Stack>
}
`
const GRID_MODES_TSX = `import { Badge, Grid, Segmented, Stack } from "march/ui"

const MODES = [
  { value: "default", label: "Varsayılan: hizalı sütunlar" },
  { value: "stretch", label: "fill=\\"stretch\\": son satır alanı paylaşır" },
  { value: "last", label: "fill=\\"last\\": son kart kalan alana uzar" },
  { value: "balance", label: "balance: satırlar dengelenir" },
  { value: "both", label: "balance + stretch" },
]

function Tile(props: { n: number }) {
  return <div class="tile"><Badge tone="primary">{props.n}</Badge><span>Kart {props.n}</span></div>
}

export function FiveModes() {
  let $cols = "5"
  let $count = "7"
  const gridOf = (mode: string) => {
    const cols = Number($cols), items = Array.from({ length: Number($count) }, (_, i) => <Tile n={i + 1} />)
    if (mode === "default") return <Grid cols={cols} gap={2}>{items}</Grid>
    if (mode === "stretch") return <Grid cols={cols} gap={2} fill="stretch">{items}</Grid>
    if (mode === "last") return <Grid cols={cols} gap={2} fill="last">{items}</Grid>
    if (mode === "balance") return <Grid cols={cols} gap={2} balance>{items}</Grid>
    return <Grid cols={cols} gap={2} balance fill="stretch">{items}</Grid>
  }
  return <Stack gap={3}>
    <Stack direction="row" gap={3} wrap>
      <Segmented bind:value={$cols} aria-label="Sütun" options={["3", "4", "5"].map((v) => ({ value: v, label: v + " sütun" }))} />
      <Segmented bind:value={$count} aria-label="Kart" options={["5", "7", "11"].map((v) => ({ value: v, label: v + " kart" }))} />
    </Stack>
    {MODES.map((m) => <section class="mode">
      <strong>{m.label}</strong>
      <div class="frame">{() => gridOf(m.value)}</div>
    </section>)}
  </Stack>
}
`
const GRID_CSS = `.tile { display: flex; align-items: center; gap: var(--m-space-2); padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-surface); font-size: var(--m-text-sm); }
.frame { padding: var(--m-space-3); border: 1px dashed var(--m-border); border-radius: var(--m-radius-3); }
.mode { display: grid; gap: var(--m-space-2); font-size: var(--m-text-sm); }
.w-30 { inline-size: 30%; } .w-40 { inline-size: 40%; } .w-50 { inline-size: 50%; } .w-60 { inline-size: 60%; }
.w-70 { inline-size: 70%; } .w-80 { inline-size: 80%; } .w-90 { inline-size: 90%; } .w-100 { inline-size: 100%; }
`

export default function Layout(props: { params?: { rest?: string } }) {
  // the old address of the second example opens the grid page at it
  const at = (props.params?.rest ?? "") === "grid-modes" ? "bes-mod" : null
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  const params = at ? { rest: "grid-live" } : props.params
  const RENDER: Record<string, () => unknown> = {
    "grid-live": () => <>
      <CodePanel id="son-satir" step={1} title="Son satır: canlı karşılaştırma" text={<p>Kart sayısını, sütunu ve kapsayıcı genişliğini değiştir. <code>Grid</code> hiçbir genişlikte yatay taşmaz: kutu istenen sütunlara dar gelince sütunlar kendiliğinden azalır (en dar sütun 9rem, <code>minCol</code> ile değişir). Son satırı <code>fill</code> ve <code>balance</code> belirler.</p>}>
        <ExampleIde label="Son satır" files={[{ name: "GridLastRow.tsx", code: GRID_LIVE_TSX }, { name: "grid.css", code: GRID_CSS }]} />
      </CodePanel>
      <CodePanel id="bes-mod" step={2} title="Beş mod yan yana" text={<p>Aynı kart ve sütun sayısıyla beş davranış: varsayılan hizalı sütunlar, <code>fill="stretch"</code> son satırın alanı paylaşması, <code>fill="last"</code> son kartın uzaması, <code>balance</code> satırların dengelenmesi (7 kart, 5 sütun: 4 + 3) ve ikisi birlikte.</p>}>
        <div class="lay-tall"><ExampleIde label="Beş mod" files={[{ name: "FiveModes.tsx", code: GRID_MODES_TSX }, { name: "grid.css", code: GRID_CSS }]} /></div>
      </CodePanel>
    </>,
    "grid": () => <ComponentDemo folder="layout/grid" title="Grid: seçenekler" desc="Sütun sayısı, son satırın davranışı ve dengeleme. Dar ekranda sütunlar kendiliğinden azalır." />,
    "stack": () => <ComponentDemo folder="layout/stack" title="Stack, Toolbar ve Divider" desc="Satır ya da sütun, boşluk belirteçleri (0–8), hizalama ve satır kaydırma; etiketli araç çubuğu ve ayraçlar." />,
    "joined": () => <ComponentDemo folder="layout/joined" title="Joined: bir bütün gibi" desc="İçine ne konursa kendi çerçevesini, köşesini, gölgesini bırakır; bütünün tek çerçevesi ve köşesi, aralarda çizgi; dikey ya da yatay." />,
    "spacer": () => <ComponentDemo folder="layout/spacer" title="Spacer: esnek boşluk" desc="Kendinden sonrakileri satırın mantıksal sonuna iter; RTL'de aynalanır." />,
    "splitter": () => <ComponentDemo folder="layout/splitter" title="Splitter: boyutlandırılabilir bölmeler" desc="Tutamacı sürükleyin ya da odaklayıp ← → (RTL'de aynalı), Home / End; Enter başlangıç payına döndürür." />,
    "accordion": () => <ComponentDemo folder="layout/accordion" title="Accordion: açılır bölümler" desc="Varsayılan tek açık bölüm; birden çok açık seçeneği, yükseklik animasyonu, başlıklar arasında ↑ ↓ Home End." />,
    "disclosure": () => <ComponentDemo folder="layout/disclosure" title="Disclosure: katlanır bölüm" desc="Yerel details / summary üzerinde: klavye ve ekran okuyucu desteği hazır, açılıp kapanma animasyonlu." />,
    "layout": () => <ComponentDemo folder="layout/layout" title="Layout: değiştirilebilir sayfa çerçevesi" desc="Bölgeler (üst bilgi, gezinme, yan alan, alt bilgi, dört köşe), ada göre açılıp kapanan davranışlar (başa dön, okuma çubuğu, rota odağı, kaydırınca gizlenen üst bilgi) ve Layout.extend ile türetme. Bu vitrin de bir Layout: sağ alttaki düğme ve üstteki okuma çubuğu oradan gelir." />,
    "bottom-right-controls": () => <ComponentDemo folder="layout/bottom-right-controls" title="Sayfa köşeleri: BottomRightControls" desc="Sayfa çapı denetimler dört köşeden birine sırayla yerleşir, üst üste binmez; sağdan sola yazımda aynalanır." />,
    "overlay-scope": () => <ComponentDemo folder="layout/overlay-scope" title="OverlayScope: katmanların açılacağı kutu" desc="İçinde açılan çekmece, pencere, menü ve bildirim bu kutuda kalır; kipli pencere yalnız kutuyu kilitler. target: &quot;page&quot; ile sayfada açılır." />,
    "window": () => <ComponentDemo folder="layout/window" title="Window: taşınır, boyutlanır pencere" desc="Başlıktan sürükle; kenara bırakınca yarısına, üste bırakınca tamamına yerleşir; başlığa çift tıkla: alanı kapla. Kenar ve köşeden boyutla; küçült, kapla, kapat. HADİ, Mac ve Windows görünümü. Klavye: başlıkta oklar taşır, Shift ile boyutlar." />,
    "panel-header": () => <ComponentDemo folder="layout/panel-header" title="PanelHeader: panel başlık çubuğu" desc="Diyalog, çekmece, pencere, kart ve düzenleyici başlıklarının tek çubuğu: her parça açılıp kapanır ya da kendi düğümünle değişir; footer kipi aynı çubuğu panelin altına çizer." />,
    "resize-handle": () => <ComponentDemo folder="layout/resize-handle" title="ResizeHandle: boyutlandırma tutamacı" desc="value + set verince tam ayırıcı: sürükle, ok tuşları (RTL'de aynalı), Home / End, Enter başa döndürür. Köşede kendi hareketine bağlanan yalın tutamaç olur." />,
    "device-picker": () => <ComponentDemo folder="layout/device-picker" title="DevicePicker: cihaz seçici" desc="Onlarca telefon, tablet ve masaüstü ekranı; her biri oranlarıyla bir silüet, CSS boyutu ve piksel oranıyla. Ad ya da boyutla ara, grupla, dikey / yatay çevir, kendi cihazını oluştur (bu tarayıcıda saklanır)." />,
    "device-preview": () => <ComponentDemo folder="layout/device-preview" title="DevicePreview: gerçek cihaz önizlemesi" desc="Telefon, tablet ya da masaüstü penceresi; gerçek ekran boyu, dönerek yatay / dikey. Fare parmak olur: gerçek dokunma olayları, sürükle-kaydır, fırlatma, uzun bas; Shift + sürükle kıstırır ve döndürür, kumandadan 2–3 parmak ve hazır hareketler. Kumanda: salla (devicemotion), eğ, çevrimdışı, pil, arka plan, klavye. Ekran bir OverlayScope: çekmece cihazın içinde açılır." />,
    "exploded-view": () => <ComponentDemo folder="layout/exploded-view" title="ExplodedView: parçalarına ayır" desc="İçindeki AYNI öğeler eğilir ve plaka plaka yükselir; kapatınca geri iner. Parça seçicileri verirsen o parçalar adlarıyla kalkar; vermezsen tek öğe gölge, zemin, içerik ve odak halkası katmanlarına açılır. Ayrıkken bir plakaya tıkla: adı sahnenin altına yazılır." />,
    "app-shell": () => <ComponentDemo folder="layout/app-shell" title="AppShell: uygulama çerçevesi" desc="Kenar çubuğu sütunu, üst duyuru ve kayan ana alan; önce gelen 'İçeriğe geç' bağlantısı. Dar ekranda tam genişlik." />,
  }
  return <Hub section="/layout" topics={TOPICS} kicker="Yerleşim" title="Yerleşim" lead="Grid hiçbir genişlikte yatay taşmaz. Son satır için isteğe bağlı fill (stretch: kalan alanı eşit paylaş, last: son kart genişlesin) ve balance (satırlara dengeli dağıt). Yalnız CSS; telefonda tek sütun." render={RENDER} params={params} />
}
