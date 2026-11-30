// The design view of a .tsx file in layout: "project" (march/designer). Every .tsx / .jsx tab gets a switch in its
// own bar: Kod (the code editor, as before: the default), Tasarım (the page as a canvas with the inspector beside it)
// and Yan yana (code and canvas side by side). The palette ("Bileşenler") and the layers ("Katmanlar") are activities
// of the side bar, for the design tab in front. Design actions are plain edits of the file's text (the editor, the
// dirty dot, save, Source Control and the preview see them as typing), so the developer can always go back to the
// code and keep writing by hand: the canvas, the layers and the inspector follow the text.
// The palette is generated from the site's catalog (cards.gen.ts, written from March's published data on every build:
// every component with its Turkish page title, its March name and the subpath that exports it), so a new component
// appears by itself; the inspector reads the same props tables as the
// API reference (public/comp/<category>.json). march/designer loads with the first design view (its own chunk).
import "./designer.css"
import { signal, computed, effect, untrack, onCleanup } from "march"
import { appUrl } from "march/base"
import { Segmented, Empty, Spinner } from "march/ui"
import { layers as layersIcon, grid as gridIcon } from "march/icons"
import type { AppKit, AppFile, FileType } from "march/app-ui"
import { createPreviewHost } from "../preview-host.tsx"
import { TOPIC_PAGES } from "../../topics.ts"
import { cards } from "../../catalog/cards.gen.ts"
import { registerActivity } from "./types.ts"
import type { Project } from "./model.ts"

type DesignerMod = typeof import("march/designer")
type Designer = ReturnType<DesignerMod["createDesigner"]>
type PaletteItem = import("march/designer").PaletteItem
type PropInfo = import("march/designer").PropInfo

export interface DesignHost {
  project: () => Project | null;
  /** The IDE's plugin kit (its file types: the code editor this view keeps for "Kod"). */
  kit: () => AppKit | null;
  /** The last bundle drawn in the preview (the canvas runs the same). */
  code: () => string;
  /** Builds the project from what is typed in the editors (the design's edits) and draws it. */
  build: () => void;
  /** Opens a file at a line (the code of a selected element). */
  openFile: (path: string, o: { line?: number }) => void;
}

let mod: Promise<DesignerMod> | null = null
const loadDesigner = (): Promise<DesignerMod> => (mod ??= import("march/designer"))

// ------------------------------------------------------------------------------------------------- the palette
/** Category titles of the palette, in the order people look for them (layout first: a page starts with its frame). */
const CATEGORIES: Record<string, string> = {
  layout: "Yerleşim", landing: "Web siteleri", typography: "Yazı", actions: "Eylemler", forms: "Formlar",
  data: "Veri gösterimi", navigation: "Gezinme", feedback: "Geri bildirim", overlays: "Katmanlar", media: "Medya",
  social: "Sosyal", motion: "Hareket", composite: "Uygulama parçaları",
}
// The code a component starts with: what a person writes first (a label for a button, a gap for a stack). Anything
// not here drops as `<Name />`; its required props come from the inspector.
const STARTERS: Record<string, string> = {
  Button: "<Button>Düğme</Button>", IconButton: `<IconButton icon="star" label="Yıldızla" />`, Chip: "<Chip>Etiket</Chip>",
  Badge: "<Badge>Yeni</Badge>", Alert: `<Alert tone="info" title="Bilgi">Açıklama</Alert>`, Card: "<Card>\n  İçerik\n</Card>",
  Stack: `<Stack gap={3}>\n</Stack>`, Grid: `<Grid cols={3} gap={3}>\n</Grid>`, Layout: "<Layout>\n</Layout>", Spacer: "<Spacer />",
  TextInput: `<TextInput label="Ad" />`, Textarea: `<Textarea label="Mesaj" />`, Select: `<Select label="Seç" options={["Bir", "İki"]} />`,
  Checkbox: `<Checkbox label="Kabul ediyorum" />`, Toggle: `<Toggle label="Bildirimler" />`, Slider: `<Slider label="Ses" />`,
  NumberInput: `<NumberInput label="Adet" />`, DatePicker: `<DatePicker label="Tarih" />`, SearchBox: `<SearchBox placeholder="Ara" />`,
  Tabs: `<Tabs tabs={[{ id: "a", label: "Birinci", content: "…" }, { id: "b", label: "İkinci", content: "…" }]} />`,
  Accordion: `<Accordion items={[{ title: "Soru", content: "Cevap" }]} />`, Progress: "<Progress value={40} />",
  Spinner: "<Spinner />", Skeleton: "<Skeleton />", Empty: `<Empty title="Henüz bir şey yok" />`, Avatar: `<Avatar name="Ada Yılmaz" />`,
  Kbd: "<Kbd>Ctrl</Kbd>", SectionLabel: "<SectionLabel>Bölüm</SectionLabel>", Stat: `<Stat label="Kullanıcı" value={1200} />`,
  Counter: "<Counter value={1200} suffix=\"+\" />", ScrollProgress: "<ScrollProgress />", Reveal: "<Reveal>\n</Reveal>",
  SectionHead: `<SectionHead eyebrow="Bölüm" title="Başlık" lead="Kısa açıklama" />`,
}
const CONTAINERS = new Set(["Stack", "Grid", "Layout", "Card", "SiteSection", "Reveal", "Disclosure", "Window", "Joined", "Accordion", "Splitter", "AppShell", "Parallax", "HorizontalScroll"])
// Page sections: a landing block with content to start from, in its section (the props each block needs)
const SECTIONS: readonly PaletteItem[] = [
  { name: "SiteNav", title: "Üst menü", category: "landing", from: "march/landing", section: true, code: `<SiteNav brand="Marka" links={[{ label: "Özellikler", href: "#ozellikler" }, { label: "Fiyatlar", href: "#fiyatlar" }]} />` },
  { name: "Hero", title: "Karşılama", category: "landing", from: "march/landing", section: true, code: `<Hero title="Bugün başla" lead="Ürününü bir cümleyle anlat." actions={[{ label: "Hemen dene" }, { label: "Daha fazla", variant: "secondary" }]} />` },
  { name: "FeatureGrid", title: "Özellikler", category: "landing", from: "march/landing", section: true, code: `<SiteSection id="ozellikler" eyebrow="Neler var" title="Her şey tek yerde">\n  <FeatureGrid items={[{ title: "Hızlı", body: "Açılır açılmaz hazır." }, { title: "Güvenli", body: "Verin sende kalır." }, { title: "Esnek", body: "İstediğin gibi değiştir." }]} />\n</SiteSection>` },
  { name: "StatsBand", title: "Rakamlar", category: "landing", from: "march/landing", section: true, code: `<StatsBand items={[{ value: 1200, label: "kullanıcı" }, { value: 98, label: "memnuniyet %" }, { value: 24, label: "ülke" }]} />` },
  { name: "Pricing", title: "Fiyatlar", category: "landing", from: "march/landing", section: true, code: `<SiteSection id="fiyatlar" title="Fiyatlar">\n  <Pricing plans={[{ name: "Ücretsiz", price: 0 }, { name: "Pro", price: { monthly: 99, yearly: 990 } }]} />\n</SiteSection>` },
  { name: "Testimonials", title: "Yorumlar", category: "landing", from: "march/landing", section: true, code: `<SiteSection title="Ne diyorlar">\n  <Testimonials items={[{ quote: "Çok kolay oldu.", name: "Ada" }, { quote: "Ekibimiz bayıldı.", name: "Can" }]} />\n</SiteSection>` },
  { name: "Faq", title: "Sık sorulanlar", category: "landing", from: "march/landing", section: true, code: `<SiteSection title="Sık sorulanlar">\n  <Faq items={[{ q: "Ücretli mi?", a: "Temel kullanım ücretsiz." }, { q: "Verilerim nerede?", a: "Senin hesabında." }]} />\n</SiteSection>` },
  { name: "LogoCloud", title: "Logolar", category: "landing", from: "march/landing", section: true, code: `<LogoCloud title="Bize güvenenler" logos={[{ name: "Birinci" }, { name: "İkinci" }, { name: "Üçüncü" }]} />` },
  { name: "CtaBand", title: "Harekete geçir", category: "landing", from: "march/landing", section: true, code: `<CtaBand title="Hazır mısın?" actions={[{ label: "Ücretsiz başla" }]} />` },
  { name: "SiteFooter", title: "Alt bilgi", category: "landing", from: "march/landing", section: true, code: `<SiteFooter brand="Marka" />` },
]

let palette: PaletteItem[] | null = null
/** Every component of the catalog (cards.gen.ts: folder, March name, summary, its page, its API page) → a palette
 *  item with the page's Turkish title; the subpath is the API page's (`ui/Button` → march/ui, `core/x` → march). */
const loadPalette = (): PaletteItem[] => (palette ??= (() => {
  const byPath = new Map(TOPIC_PAGES.map((t) => [t.path, t] as const))
  const out: PaletteItem[] = []
  for (const c of cards) {
    if (!c.a || !/^[A-Z]/.test(c.n)) continue
    const path = c.a.split("/").slice(0, -1).join("/"), category = c.f.split("/")[0]!
    const page = c.w ? byPath.get(c.w) : undefined
    out.push({ name: c.n, title: page?.title ?? c.n, category, categoryTitle: CATEGORIES[category] ?? category, summary: c.s, from: path === "core" ? "march" : `march/${path}`,
      ...(STARTERS[c.n] ? { code: STARTERS[c.n] } : {}), ...(CONTAINERS.has(c.n) ? { container: true } : {}),
      href: appUrl(`api/${c.a}`), keywords: `${c.f} ${page?.desc ?? ""}` })
  }
  return [...out, ...SECTIONS.map((x) => ({ ...x, categoryTitle: CATEGORIES.landing }))]
})())

// ------------------------------------------------------------------------------------------------- props for the inspector
const tables = new Map<string, Promise<Record<string, { props?: string[][] }>>>()
const propsOf = async (name: string): Promise<readonly PropInfo[]> => {
  const folder = cards.find((c) => c.n === name)?.f
  if (!folder) return []
  const cat = folder.split("/")[0]!
  if (!tables.has(cat)) tables.set(cat, fetch(appUrl(`comp/${cat}.json`)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))
  const t = (await tables.get(cat)!)[folder]
  const { propsFromTable } = await loadDesigner()
  return propsFromTable(t?.props ?? [])
}

// ------------------------------------------------------------------------------------------------- the design tab
type Mode = "code" | "design" | "split"
const MODE_KEY = "sc.design.mode"
const readModes = (): Record<string, Mode> => { try { return JSON.parse(localStorage.getItem(MODE_KEY) ?? "{}") as Record<string, Mode> } catch { return {} } }
/** The designer of the design tab in front (the palette and layers activities show it). */
const front = signal<Designer | null>(null)
const mods = signal<DesignerMod | null>(null)

/** A .tsx tab: the bar (Kod / Tasarım / Yan yana) over the code editor and, once asked, the canvas + inspector. */
function DesignTab(props: { file: AppFile; codeType: () => FileType | null; host: DesignHost }) {
  const f = props.file
  const mode = signal<Mode>(readModes()[f.path] ?? "code")
  const setMode = (m: Mode): void => {
    mode.set(m)
    try { localStorage.setItem(MODE_KEY, JSON.stringify({ ...readModes(), [f.path]: m })) } catch { /* private mode */ }
  }
  const designing = computed(() => mode() !== "code")
  const designer = signal<Designer | null>(null)
  // the canvas: its own frame running the project's last bundle (the same as the preview's)
  const canvasHost = createPreviewHost({ title: "Tasarım tuvali", allow: "clipboard-write", idle: 0, onReload: () => void draw() })
  let box: HTMLElement | null = null
  const draw = async (): Promise<void> => {
    const code = untrack(props.host.code)
    if (!code || !box) return
    try { const r = await canvasHost.runtime(), root = canvasHost.root(); if (root && code === untrack(props.host.code)) await r.runApp(code, root) } catch { /* the preview's Output shows the error */ }
  }
  onCleanup(() => canvasHost.dispose())
  // the design is made the first time it is asked for (march/designer loads then)
  effect(() => {
    if (!designing() || untrack(designer)) return
    void loadDesigner().then((m) => {
      mods.set(m)
      const d = m.createDesigner({ file: { path: f.path, text: f.text, set: f.set }, palette: loadPalette(), props: propsOf, storageKey: "sc.design.favorites" })
      designer.set(d)
      if (untrack(designing)) front.set(d)
    })
  })
  effect(() => { const d = designer(); if (designing() && d) front.set(d); else if (untrack(front) === d) front.set(null) })
  onCleanup(() => { if (untrack(front) === untrack(designer)) front.set(null) })
  // the canvas follows the bundle; a design edit (or typing while the canvas shows) builds again from the typed text
  effect(() => { props.host.code(); if (designing()) untrack(() => void draw()) })
  let buildTimer: ReturnType<typeof setTimeout> | undefined
  let seen = untrack(f.text)
  effect(() => {
    const t = f.text()
    if (!designing() || t === seen) return
    seen = t
    clearTimeout(buildTimer); buildTimer = setTimeout(() => props.host.build(), 220)
  })
  onCleanup(() => clearTimeout(buildTimer))
  // "show in code": the side-by-side view with the caret on the element
  effect(() => {
    const d = designer(), x = d?.reveal()
    if (!d || !x) return
    untrack(() => { d.reveal.set(null); if (mode.peek() === "design") setMode("split"); props.host.openFile(f.path, { line: x.line }) })
  })

  // the code editor's caret (its textarea) → the element written there, selected in the design
  const caretToDesign = (e: Event): void => {
    const t = e.target as HTMLTextAreaElement | null, d = untrack(designer), m = untrack(mods)
    if (!d || !m || mode.peek() !== "split" || t?.tagName !== "TEXTAREA") return
    const x = m.nodeAtOffset(untrack(d.doc), t.selectionStart ?? 0)
    if (x && untrack(d.selected)[0] !== x) d.select(x)
  }
  const code = untrack(() => props.codeType()?.mount(f) ?? <pre class="m-app-plain">{() => f.text()}</pre>)
  return <div class={() => `pj-design is-${mode()}`}>
    <div class="pj-design-bar" role="toolbar" aria-label="Görünüm">
      <Segmented size="sm" aria-label="Görünüm" value={mode} onChange={(m: unknown) => setMode(m as Mode)}
        options={[{ value: "code", label: "Kod" }, { value: "design", label: "Tasarım" }, { value: "split", label: "Yan yana" }]} />
      {() => (designing() ? <span class="pj-design-hint">Sürükle bırak · çift tıkla metni düzenle · Del sil · Ctrl+D çoğalt · Ctrl+Z geri al</span> : null)}
    </div>
    <div class="pj-design-body">
      {/* in "Yan yana" the caret selects: the element under the code editor's caret is selected on the canvas */}
      <div class="pj-design-code" on:pointerup={caretToDesign} on:keyup={caretToDesign}>{code}</div>
      {() => {
        if (!designing()) return null
        const d = designer(), m = mods()
        if (!d || !m) return <div class="pj-design-wait" role="status"><Spinner size="sm" decorative /><span>Tasarımcı yükleniyor…</span></div>
        return untrack(() => {
          const content = <div class="pj-design-frame" ref={(el: HTMLElement) => { box = el; canvasHost.attach(el); void draw() }} /> as HTMLElement
          return <div class="pj-design-stage">
            <m.DesignCanvas designer={d} content={content} file={f.path.replace(/^\/+/, "")} />
            <aside class="pj-design-insp" aria-label="Denetçi"><m.DesignInspector designer={d} onApi={(name: string) => { const it = d.itemOf(name); if (it?.href) globalThis.open(it.href, "_blank", "noopener") }} /></aside>
          </div>
        })
      }}
    </div>
  </div>
}

/** The palette / layers activity: the front design tab's, or a note on how to open one. */
function Side(props: { part: "palette" | "layers" }) {
  return <div class="pj-design-side">{() => {
    const d = front(), m = mods()
    if (!d || !m) return <Empty size="sm" title={props.part === "palette" ? "Tasarım görünümü kapalı" : "Katman yok"}>Bir .tsx dosyası aç ve sekmesinin çubuğunda Tasarım'ı seç: bileşenleri buradan sayfaya sürükle.</Empty>
    return untrack(() => (props.part === "palette" ? <m.DesignPalette designer={d} categories={CATEGORIES} /> : <m.DesignLayers designer={d} />))
  }}</div>
}

/** Adds the design view to layout: "project": the .tsx file type and the two activities. Returns the remover. */
export function installDesigner(host: DesignHost): () => void {
  const offs: (() => void)[] = []
  offs.push(registerActivity({ id: "design-palette", label: "Bileşenler (tasarım)", icon: gridIcon, order: 30, render: () => <Side part="palette" /> }))
  offs.push(registerActivity({ id: "design-layers", label: "Katmanlar (tasarım)", icon: layersIcon, order: 31, render: () => <Side part="layers" /> }))
  // the file type: once the kit is there; the code editor it keeps is the best other type for the path
  effect(() => {
    const kit = host.kit()
    if (!kit || kit.has("march.design")) return
    untrack(() => kit.add({
      id: "march.design",
      title: "Tasarım görünümü",
      activate(ctx) {
        ctx.fileType({
          id: "march-design", title: "Tasarım", priority: 50, match: /\.[jt]sx$/,
          mount: (file: AppFile) => {
            const codeType = (): FileType | null => {
              let best: FileType | null = null
              for (const t of kit.fileTypes()) if (t.id !== "march-design" && (typeof t.match === "function" ? t.match(file.path) : t.match.test(file.path)) && (!best || (t.priority ?? 0) > (best.priority ?? 0))) best = t
              return best
            }
            return <DesignTab file={file} codeType={codeType} host={host} />
          },
        })
      },
    }))
  })
  return () => { for (const off of offs) off(); untrack(host.kit)?.remove("march.design"); front.set(null) }
}
