// "Tasarım modu" in layout: "project": march/designer's designModePlugin, added to the layout's plugin kit the first
// time it is opened (the toolbar's design button, Ctrl+Shift+D or the command palette). It opens full width over the
// editor and the preview: palette and layers | the compiled page itself (the same bundle the preview runs, in its own
// frame) | Özellikler. It designs the .tsx file in front (or one picked in its bar); design actions are plain edits
// of that file's text (the editor, the dirty dot, save, Source Control and the preview see them as typing), the page
// rebuilds from the typed text, and typing in the code editor flows back into the design.
// The palette is generated from the site's catalog (cards.gen.ts, written from March's published data on every build:
// every component with its Turkish page title, its March name and the subpath that exports it), so a new component
// appears by itself; the inspector reads the same props tables as the
// API reference (public/comp/<category>.json). march/designer loads with the first design view (its own chunk).
import "./designer.css"
import { signal, effect, untrack, t } from "march"
import { appUrl } from "march/base"
import { toast } from "march/ui"
import type { AppKit, AppFile, DockApi } from "march/app-ui"
import { hotkeys } from "march/managers"
import { createPreviewHost } from "../preview-host.tsx"
import { pages } from "../../app.tsx"
import type { cards as Cards } from "../../catalog/cards-info.gen.ts"
import type { Project } from "./model.ts"

import type { PaletteItem, PropInfo, designModePlugin as DesignModePlugin, propsFromTable as PropsFromTable } from "march/designer"

/** What this file uses of march/designer (loaded on the first open). */
type DesignerMod = { designModePlugin: typeof DesignModePlugin; propsFromTable: typeof PropsFromTable }

export interface DesignHost {
  project: () => Project | null;
  /** The layout's plugin kit (the design plugin is added to it). */
  kit: () => AppKit | null;
  dock: () => DockApi | null;
  /** The .tsx file in front, as the editor holds it (its typed text), or null. */
  file: () => AppFile | null;
  /** A project file as the editors hold it (its buffer opened, no tab): the data files a page is drawn from. */
  fileFor: (path: string) => Promise<AppFile | null>;
  /** Opens a file (the bar's file picker; "show in code" with a line). */
  openFile: (path: string, o?: { line?: number }) => void;
  /** The last bundle drawn in the preview (the canvas runs the same). */
  code: () => string;
  /** Builds the project from what is typed in the editors and draws it. */
  build: () => void;
}

let mod: Promise<DesignerMod> | null = null
const loadDesigner = (): Promise<DesignerMod> => (mod ??= import("march/designer") as Promise<DesignerMod>)

// ------------------------------------------------------------------------------------------------- the palette
/** Category titles of the palette, in the order people look for them (layout first: a page starts with its frame). */
const categories = (): Record<string, string> => ({
  layout: t`Yerleşim`, landing: t`Web siteleri`, typography: t`Yazı`, actions: t`Eylemler`, forms: t`Formlar`,
  data: t`Veri gösterimi`, navigation: t`Gezinme`, feedback: t`Geri bildirim`, overlays: t`Katmanlar`, media: t`Medya`,
  social: t`Sosyal`, motion: t`Hareket`, composite: t`Uygulama parçaları`,
})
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
const sections = (): readonly PaletteItem[] => [
  { name: "SiteNav", title: t`Üst menü`, category: "landing", from: "march/landing", section: true, code: `<SiteNav brand="Marka" links={[{ label: "Özellikler", href: "#ozellikler" }, { label: "Fiyatlar", href: "#fiyatlar" }]} />` },
  { name: "Hero", title: t`Karşılama`, category: "landing", from: "march/landing", section: true, code: `<Hero title="Bugün başla" lead="Ürününü bir cümleyle anlat." actions={[{ label: "Hemen dene" }, { label: "Daha fazla", variant: "secondary" }]} />` },
  { name: "FeatureGrid", title: t`Özellikler`, category: "landing", from: "march/landing", section: true, code: `<SiteSection id="ozellikler" eyebrow="Neler var" title="Her şey tek yerde">\n  <FeatureGrid items={[{ title: "Hızlı", body: "Açılır açılmaz hazır." }, { title: "Güvenli", body: "Verin sende kalır." }, { title: "Esnek", body: "İstediğin gibi değiştir." }]} />\n</SiteSection>` },
  { name: "StatsBand", title: t`Rakamlar`, category: "landing", from: "march/landing", section: true, code: `<StatsBand items={[{ value: 1200, label: "kullanıcı" }, { value: 98, label: "memnuniyet %" }, { value: 24, label: "ülke" }]} />` },
  { name: "Pricing", title: t`Fiyatlar`, category: "landing", from: "march/landing", section: true, code: `<SiteSection id="fiyatlar" title="Fiyatlar">\n  <Pricing plans={[{ name: "Ücretsiz", price: 0 }, { name: "Pro", price: { monthly: 99, yearly: 990 } }]} />\n</SiteSection>` },
  { name: "Testimonials", title: t`Yorumlar`, category: "landing", from: "march/landing", section: true, code: `<SiteSection title="Ne diyorlar">\n  <Testimonials items={[{ quote: "Çok kolay oldu.", name: "Ada" }, { quote: "Ekibimiz bayıldı.", name: "Can" }]} />\n</SiteSection>` },
  { name: "Faq", title: t`Sık sorulanlar`, category: "landing", from: "march/landing", section: true, code: `<SiteSection title="Sık sorulanlar">\n  <Faq items={[{ q: "Ücretli mi?", a: "Temel kullanım ücretsiz." }, { q: "Verilerim nerede?", a: "Senin hesabında." }]} />\n</SiteSection>` },
  { name: "LogoCloud", title: t`Logolar`, category: "landing", from: "march/landing", section: true, code: `<LogoCloud title="Bize güvenenler" logos={[{ name: "Birinci" }, { name: "İkinci" }, { name: "Üçüncü" }]} />` },
  { name: "CtaBand", title: t`Harekete geçir`, category: "landing", from: "march/landing", section: true, code: `<CtaBand title="Hazır mısın?" actions={[{ label: "Ücretsiz başla" }]} />` },
  { name: "SiteFooter", title: t`Alt bilgi`, category: "landing", from: "march/landing", section: true, code: `<SiteFooter brand="Marka" />` },
]

// the catalog (cards-info.gen.ts: the cards without their loaders) comes when design mode opens, not with the layout;
// the pages' titles are the shell's list (app.tsx), so the catalog's topic modules stay the shell's alone
let cards: typeof Cards = []
let catalog: Promise<void> | null = null
const loadCatalog = (): Promise<void> => (catalog ??= import("../../catalog/cards-info.gen.ts").then((c) => { cards = c.cards }))
let palette: PaletteItem[] | null = null
/** Every component of the catalog (cards.gen.ts: folder, March name, summary, its page, its API page) → a palette
 *  item with the page's Turkish title; the subpath is the API page's (`ui/Button` → march/ui, `core/x` → march). */
const loadPalette = (): PaletteItem[] => (palette ??= (() => {
  const byPath = new Map(pages().map((t) => [t.path, t] as const))
  const out: PaletteItem[] = []
  for (const c of cards) {
    if (!c.a || !/^[A-Z]/.test(c.n)) continue
    const path = c.a.split("/").slice(0, -1).join("/"), category = c.f.split("/")[0]!
    const page = c.w ? byPath.get(c.w) : undefined
    out.push({ name: c.n, title: page?.title ?? c.n, category, categoryTitle: categories()[category] ?? category, summary: c.s, from: path === "core" ? "march" : `march/${path}`,
      ...(STARTERS[c.n] ? { code: STARTERS[c.n] } : {}), ...(CONTAINERS.has(c.n) ? { container: true } : {}),
      href: appUrl(`api/${c.a}`), keywords: `${c.f} ${page?.desc ?? ""}` })
  }
  return [...out, ...sections().map((x) => ({ ...x, categoryTitle: categories().landing }))]
})())

// ------------------------------------------------------------------------------------------------- props for the inspector
const tables = new Map<string, Promise<Record<string, { props?: string[][] }>>>()
const propsOf = async (name: string): Promise<readonly PropInfo[]> => {
  await loadCatalog()
  const folder = cards.find((c) => c.n === name)?.f
  if (!folder) return []
  const cat = folder.split("/")[0]!
  if (!tables.has(cat)) tables.set(cat, fetch(appUrl(`comp/${cat}.json`)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))
  const t = (await tables.get(cat)!)[folder]
  const { propsFromTable } = await loadDesigner()
  return propsFromTable(t?.props ?? [])
}

// ------------------------------------------------------------------------------------------------- the plugin
/** Adds "Tasarım modu" to layout: "project"; `open()` shows it (loading march/designer the first time). */
export function installDesigner(host: DesignHost): { open: () => void; close: () => void; toggle: () => void; active: () => boolean; dispose: () => void } {
  // the canvas: its own frame running the project's last bundle (the same build as the preview)
  const canvasHost = createPreviewHost({ title: t`Tasarım tuvali: derlenmiş sayfa`, allow: "clipboard-write", idle: 0, onReload: () => void draw() })
  const box = <div class="pj-design-frame" /> as HTMLElement
  let attached = false
  // Each edit runs the page again (the same bundle as the preview). What the designer was looking at stays: the
  // scroll of the page and of its inner scrollers is read before and put back at once (before the browser paints, so
  // nothing jumps), then again as lazy parts arrive; the selection is kept by the designer itself. The page is flat
  // (motion.flat(true), not saved: the visitor's own setting is untouched): nothing moves, and what changes as you
  // scroll (story steps, sideways panels, marquees, slides, reveals) is laid out one after another, all selectable.
  type Win = Window & { __marchPreview?: Record<string, { motion?: { flat?(on: boolean): boolean; config(p: object, o: object): unknown } } | undefined> }
  const scrollOf = (doc: Document): { win: [number, number]; els: [string, number, number][] } => ({
    win: [doc.defaultView?.scrollX ?? 0, doc.defaultView?.scrollY ?? 0],
    els: [...doc.querySelectorAll<HTMLElement>("[data-m-src]")].filter((e) => e.scrollTop || e.scrollLeft).map((e) => [e.getAttribute("data-m-src")!, e.scrollLeft, e.scrollTop]),
  })
  const putScroll = (doc: Document, s: ReturnType<typeof scrollOf>): void => {
    const w = doc.defaultView
    if (w && (w.scrollX !== s.win[0] || w.scrollY !== s.win[1])) w.scrollTo({ left: s.win[0], top: s.win[1], behavior: "instant" as ScrollBehavior })
    for (const [mark, x, y] of s.els) { const e = doc.querySelector<HTMLElement>(`[data-m-src="${CSS.escape(mark)}"]`); if (e) { e.scrollLeft = x; e.scrollTop = y } }
  }
  const draw = async (): Promise<void> => {
    const code = untrack(host.code)
    if (!code || !attached) return
    try {
      const r = await canvasHost.runtime(), root = canvasHost.root(), win = canvasHost.frame()?.contentWindow as Win | null
      if (!root || code !== untrack(host.code)) return
      // flat page: no motion, and scroll-driven parts (steps, sideways panels, marquees, slides) laid out one after another
      const m = win?.__marchPreview?.["march/motion"]?.motion
      if (m?.flat) m.flat(true); else m?.config({ reduce: "reduce" }, { persist: false })
      const doc = root.ownerDocument, before = scrollOf(doc)
      await r.runApp(code, root)
      putScroll(doc, before)
      // again while lazy parts arrive, unless the designer has scrolled since (then the page is where they want it)
      let seen = doc.defaultView?.scrollY ?? 0
      for (const ms of [50, 150, 400, 900]) setTimeout(() => {
        const y = doc.defaultView?.scrollY ?? 0
        if (code !== untrack(host.code) || (y !== seen && y !== before.win[1])) { seen = -1; return }
        if (seen < 0) return
        putScroll(doc, before); seen = doc.defaultView?.scrollY ?? 0
      }, ms)
    } catch { /* the Output panel shows the error */ }
  }
  const page = (): Element => { if (!attached) { attached = true; canvasHost.attach(box); queueMicrotask(() => void draw()) } return box }
  const stopDraw = effect(() => { host.code(); untrack(() => void draw()) })
  const shown = signal(false)
  // the project's code files (src/data/*.ts, other components): a nav link or a pricing row drawn from their arrays
  // is edited there; their buffers are opened (no tabs) when design mode first opens, again when files come and go
  const dataFiles = signal<readonly AppFile[]>([])
  const loadData = async (): Promise<void> => {
    const paths = (untrack(host.project)?.paths() ?? []).filter((e) => !e.dir && /\.(ts|tsx|js|jsx)$/.test(e.path) && !/(^|\/)(node_modules|\.git)\//.test(e.path) && !/\.(test|spec)\.[jt]sx?$/.test(e.path)).map((e) => e.path).slice(0, 200)
    const list = (await Promise.all(paths.map((p) => host.fileFor(p).catch(() => null)))).filter((f): f is AppFile => !!f)
    dataFiles.set(list)
  }
  type Svc = { open(): void; close(): void; toggle(): void }
  const svc = (): Svc | undefined => untrack(host.kit)?.service<Svc>("design")
  let loading: Promise<void> | null = null
  const ensure = (): Promise<void> => (loading ??= Promise.all([loadDesigner(), loadCatalog()]).then(([m]) => {
    const kit = untrack(host.kit)
    if (!kit) { loading = null; return }
    kit.add(m.designModePlugin({
      title: t`Tasarım modu`,
      file: host.file,
      dataFiles: () => dataFiles(),
      files: () => (host.project()?.paths() ?? []).filter((e) => !e.dir && /\.[jt]sx$/.test(e.path)).map((e) => e.path),
      pick: (path) => host.openFile(path),
      page,
      palette: loadPalette,
      props: propsOf,
      categories: categories(),
      storageKey: "sc.design.favorites",
      onEdit: () => host.build(),
      // "show in code": leave design mode (the layout comes back as it was), then the caret on the element
      reveal: (path, line) => { svc()?.close(); host.openFile(path, { line }) },
      // entering saves the arrangement, leaving puts it back exactly (the plugin does it with the dock)
      dock: () => untrack(host.dock),
      show: () => shown.set(true),
      hide: () => shown.set(false),
    }))
  }, (e: unknown) => { loading = null; toast(t`Tasarım modu yüklenemedi: ${String((e as Error)?.message ?? e)}`, { kind: "danger" }) }))
  const open = (): void => {
    if (!untrack(host.file)) toast(t`Önce tasarlanacak bir .tsx dosyası aç (ör. src/main.tsx)`)
    void loadData()
    void ensure().then(() => setTimeout(() => svc()?.open(), 0))
  }
  const close = (): void => { svc()?.close() }
  /** The toolbar button and Ctrl+Shift+D: in and out of design mode. */
  const toggle = (): void => { if (untrack(shown)) close(); else open() }
  const offKey = hotkeys.bind("mod+shift+d", toggle, { inInputs: true, description: t`Tasarım modu`, group: "MarchIDE" })
  return {
    open, close, toggle, active: () => shown(),
    dispose: () => { stopDraw(); offKey?.(); canvasHost.dispose(); untrack(host.kit)?.remove("march.design-mode") },
  }
}
