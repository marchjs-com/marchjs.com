// Home page sections (a lazy part): working with data and flows. A product table that sorts, filters and searches as
// you type; a board whose cards move between columns; a stay picked on a calendar; a file tree that searches and
// reorders; a welcome flow of steps, tabs and sections. Real components throughout, nothing faked.
import { computed, locale, t } from "march";
import "./data.css";
import "march/css/table.css";
import { Link } from "march/router";
import { Badge, TextInput, Toggle, toast } from "march/ui";
import { Table } from "march/table";
import { Kanban, type KanbanColumn } from "march/components/data/kanban";
import { TreeView, type TreeViewNode } from "march/components/data/tree-view";
import { Calendar } from "march/components/forms/calendar";
import { DateRangePicker, type DateRange } from "march/components/forms/date-range-picker";
import { Accordion } from "march/components/layout/accordion";
import { Tabs } from "march/components/navigation/tabs";
import { Stepper } from "march/components/navigation/stepper";
import { Reveal } from "march/components/landing/reveal";
import { Head } from "../head.tsx"
import { tx } from "../../lang/site-lang.ts";

// ── a table ─────────────────────────────────────────────────────────────────────────────────────────────────────

interface Product { id: string; name: string; category: string; price: number; stock: number; rating: number }
/** A small seeded random: the same rows on every visit. */
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
/** The words the products are made of, in the active language: [category, names] per kind, and the tones. */
const kinds = (): [string, string[]][] => [
  [t`Spor`, [t`Yürüyüş ayakkabısı`, t`Yoga matı`, t`Kamp sandalyesi`, t`Koşu tişörtü`, t`Termos`, t`Dambıl`]],
  [t`Ev`, [t`Seramik kupa`, t`Masa lambası`, t`Pamuk nevresim`, t`Bambu tepsi`, t`Kokulu mum`, t`Keten örtü`]],
  [t`Elektronik`, [t`Kablosuz kulaklık`, t`Akıllı saat`, t`Bluetooth hoparlör`, t`Powerbank`, t`Klavye`, t`Webcam`]],
  [t`Giyim`, [t`Keten gömlek`, t`Yün atkı`, t`Rüzgarlık`, t`Kot ceket`, t`Bere`, t`Spor çorap`]],
]
const tones = (): string[] => [t`Gece`, t`Kum`, t`Zeytin`, t`Mercan`, t`Buz`, t`Bal`, t`Füme`, t`Nane`]
const PRODUCT_COUNT = 10000
/** Ten thousand products, made from a few words (the table pages, sorts and searches all of them): drawn once as
 * numbers (which kind, name and tone), put into words in the active language when the table reads them. */
const PICKS = (() => {
  const r = seeded(7), out: { kind: number; name: number; tone: number; price: number; stock: number; rating: number }[] = []
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const kind = i % 4
    out.push({ kind, name: Math.floor(r() * 6), tone: Math.floor(r() * 8), price: Math.round(150 + r() * 6000), stock: Math.floor(r() * 200), rating: Math.round((3.5 + r() * 1.5) * 10) / 10 })
  }
  return out
})()
const products = (): Product[] => {
  const k = kinds(), tn = tones()
  return PICKS.map((p, i) => ({ id: `p${i + 1}`, name: `${k[p.kind]![1][p.name]!} · ${tn[p.tone]!}`, category: k[p.kind]![0], price: p.price, stock: p.stock, rating: p.rating }))
}

function DataTableSection() {
  // the rows in the active language, made again only on a language switch
  const rows = computed(products)
  return <section class="sc-sec" aria-labelledby="sc-dt-table-h">
    <Head id="sc-dt-table-h" kicker="Veri" color="brand-blue" title="Büyük veri için hızlı bir tablo" example={t`${PRODUCT_COUNT.toLocaleString("tr")} satır, tek satır kadar hafif`}
      lead="Sırala, süz, ara, seç: tablo yazarken yanıt verir. Sunucudan sayfa sayfa gelen veriyle, sanal kaydırmayla ve dar ekranda kart görünümüyle aynı bileşen." />
    <Reveal class="sc-dt-table sc-card" effect="up">
      <Table rows={rows} rowKey="id" selectable pageSize={6} exportable={false} columns={() => tx([
        { key: "name", label: "Ürün", filter: "text" },
        { key: "category", label: "Kategori", filter: "select", options: kinds().map(([c]) => c) },
        { key: "price", label: "Fiyat", format: ["money", "TRY"], align: "end", filter: "range" },
        { key: "stock", label: "Stok", align: "end" },
        { key: "rating", label: "Puan", align: "end", render: (r: Product) => <Badge tone={r.rating >= 4.6 ? "success" : "info"}>{r.rating.toLocaleString("tr")}</Badge> },
      ])} />
    </Reveal>
    <Link href="/data" class="sc-fast-link">Veri bileşenlerinin hepsi</Link>
  </section>
}

// ── a board ─────────────────────────────────────────────────────────────────────────────────────────────────────

interface Task { id: string; title: string; tag: string }
const BOARD: readonly KanbanColumn<Task>[] = [
  { id: "todo", title: "Yapılacak", color: "brand-orange", items: [
    { id: "t1", title: "Açılış sayfasını tasarla", tag: "Tasarım" }, { id: "t2", title: "Ödeme akışını yaz", tag: "Kod" }, { id: "t3", title: "Kullanıcılarla görüş", tag: "Araştırma" },
  ] },
  { id: "doing", title: "Sürüyor", color: "brand-blue", items: [
    { id: "t4", title: "Koyu temayı bitir", tag: "Tasarım" }, { id: "t5", title: "Bildirimleri bağla", tag: "Kod" },
  ] },
  { id: "done", title: "Bitti", color: "brand-green", items: [
    { id: "t6", title: "Kayıt formu", tag: "Kod" },
  ] },
]

/** The tags as shown (the data keeps the Turkish one: the badge's tone is picked by it). */
const TAGS: Record<string, () => string> = { Tasarım: () => t`Tasarım`, Kod: () => t`Kod`, Araştırma: () => t`Araştırma` }

function Board() {
  let $board = BOARD.map((c) => ({ ...c, items: [...c.items] }))
  const move = (task: Task, from: string, to: string): void => {
    $board = $board.map((c) => (c.id === from ? { ...c, items: c.items.filter((x) => x.id !== task.id) } : c.id === to ? { ...c, items: [...c.items, task] } : c))
    if (to === "done") toast(t`“${t(task.title)}” bitti`, { kind: "success" })
  }
  return <section class="sc-sec" aria-labelledby="sc-dt-board-h">
    <Head id="sc-dt-board-h" kicker="Pano" color="brand-orange" title="Sürükle bırak pano" example={t`Kartı tut, sütuna bırak`}
      lead="Sürükle bırak fareyle, kalemle, dokunarak; klavyede Alt ve ok tuşlarıyla. Kart taşınırken iz bırakır, bırakıldığı yere yumuşakça oturur." />
    <Reveal class="sc-dt-board sc-card" effect="up">
      <Kanban columns={() => tx($board)} itemKey={(x: Task) => x.id} onMove={move}
        card={(x: Task) => <div class="sc-dt-task"><b>{() => t(x.title)}</b><Badge tone={x.tag === "Kod" ? "info" : x.tag === "Tasarım" ? "primary" : "warn"}>{() => TAGS[x.tag]?.() ?? x.tag}</Badge></div>} />
    </Reveal>
  </section>
}

// ── a calendar ──────────────────────────────────────────────────────────────────────────────────────────────────

const iso = (d: Date): string => d.toISOString().slice(0, 10)
const addDays = (d: string, n: number): string => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return iso(x) }
const longDate = (d: string): string => new Intl.DateTimeFormat(locale(), { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`))
const nights = (a: string, b: string): number => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000)

function Dates() {
  const today = iso(new Date())
  let $range: DateRange | null = { from: addDays(today, 3), to: addDays(today, 7) }
  // a click on the calendar starts a new stay; the second click ends it (in either order)
  let $anchor: string | null = null
  const pick = (d: string): void => {
    if (!$anchor) { $anchor = d; $range = { from: d, to: null }; return }
    const [a, b] = $anchor <= d ? [$anchor, d] : [d, $anchor]
    $range = { from: a, to: b }
    $anchor = null
  }
  const summary = (): string => {
    const r = $range
    if (!r?.from) return t`Bir başlangıç günü seç`
    if (!r.to) return t`${longDate(r.from)} → bitiş gününü seç`
    const n = nights(r.from, r.to)
    return t`${longDate(r.from)} – ${longDate(r.to)} · ${n} gece`
  }
  return <section class="sc-sec" aria-labelledby="sc-dt-date-h">
    <Head id="sc-dt-date-h" kicker="Takvim" color="brand-green" title="Tarih ve aralık seçen takvim" example={t`Bir aralık seç ya da hazır aralıklardan birine dokun`}
      lead="Ay ızgarası, aralık seçimi, hazır aralıklar, yerel gün ve ay adları; yaz saati değişse de gün kaymaz. Klavyeyle de tam kullanılır." />
    <Reveal class="sc-dt-dates" effect="up" stagger={110}>
      <div class="sc-dt-cal sc-card">
        <Calendar value={$range?.to ?? $range?.from ?? null} rangeFrom={$range?.from ?? undefined} rangeTo={$range?.to ?? undefined} min={today} onPick={pick} locale={locale()} />
      </div>
      <div class="sc-dt-stay sc-card">
        <span class="sc-dt-cap">Konaklama</span>
        <p class="sc-dt-sum">{summary()}</p>
        <DateRangePicker bind:value={$range} min={today} />
      </div>
    </Reveal>
  </section>
}

// ── a file tree ─────────────────────────────────────────────────────────────────────────────────────────────────

/** A project tree of a few thousand files (folders × subfolders × files), drawn only as far as it is in view. */
const AREAS = ["src", "docs", "tests", "public", "scripts"]
const PARTS = ["pages", "components", "forms", "charts", "store", "router", "motion", "icons", "themes", "utils"]
const FILE_KINDS = ["Card", "List", "Form", "Chart", "Modal", "Table", "Menu", "Panel", "Badge", "Field", "Tabs", "Toast"]
const FILES: TreeViewNode[] = AREAS.map((a) => ({ id: a, label: a, children: PARTS.map((part) => ({
  id: `${a}/${part}`, label: part,
  children: Array.from({ length: 60 }, (_, k) => {
    const name = `${FILE_KINDS[k % FILE_KINDS.length]}${Math.floor(k / FILE_KINDS.length) || ""}.${a === "docs" ? "md" : a === "public" ? "svg" : "tsx"}`
    return { id: `${a}/${part}/${name}`, label: name }
  }),
})) }))
const count = (list: readonly TreeViewNode[]): number => list.reduce((n, x) => n + 1 + (x.children ? count(x.children) : 0), 0)
const NODE_COUNT = count(FILES)

function Files() {
  let $q = ""
  let $picked: string[] = []
  let $drag = true
  return <section class="sc-sec" aria-labelledby="sc-dt-tree-h">
    <Head id="sc-dt-tree-h" kicker="Ağaç" color="brand-purple" title="Büyük ağaçlar için sanal ağaç" example={t`${NODE_COUNT.toLocaleString("tr")} düğüm, akıcı bir ağaç`}
      lead="Yalnız görünen satırlar çizilir, klasörler istenince yüklenir. Ara: eşleşen yol açılır ve vurgulanır. Sürükle: önüne, arkasına, içine bırak." />
    <Reveal class="sc-dt-files" effect="up" stagger={110}>
      <div class="sc-dt-tree sc-card">
        <TextInput bind:value={$q} placeholder="Dosya ara: card, logo…" aria-label="Dosya ara" />
        <TreeView nodes={FILES} search={$q} draggable={$drag} selection="multiple" expanded={["src", "src/pages"]}
          onSelect={(ids: string[]) => { $picked = ids }} height={300} label="Proje dosyaları" />
      </div>
      <div class="sc-dt-treeside sc-card">
        <span class="sc-dt-cap">Seçili</span>
        <p class="sc-dt-sum">{$picked.length ? $picked.map((p) => p.split("/").pop()).join(", ") : "Ctrl ya da Shift ile birden çok dosya seç"}</p>
        <Toggle bind:value={$drag}>Sürükle bırak açık</Toggle>
        <ul class="sc-dt-keys">
          <li><kbd>↑</kbd><kbd>↓</kbd> satırlar arasında</li>
          <li><kbd>→</kbd> klasörü aç, <kbd>←</kbd> kapat</li>
          <li><kbd>Alt</kbd> + <kbd>↑</kbd> düğümü taşı</li>
        </ul>
      </div>
    </Reveal>
  </section>
}

// ── a welcome flow ──────────────────────────────────────────────────────────────────────────────────────────────

const ROLES = [
  { id: "dev", label: "Geliştirici", text: "Bileşenler, sinyaller, router ve test araçları seni bekliyor. Kodla başla, Playground'da dene." },
  { id: "design", label: "Tasarımcı", text: "Temalar, belirteçler, hareket eğrileri: tasarımın kodda da aynı görünür. Tema editörüyle başla." },
  { id: "lead", label: "Ekip lideri", text: "Bağımlılık yok, bütçeler test altında, erişilebilirlik hazır. Ekibin ilk günden hızlı başlar." },
]
const SETUP = [
  { title: "Tema", subtitle: "Açık, koyu ya da sistemin", content: "Sayfa sistem tercihini izler; kullanıcı istediğinde değiştirir, seçim hatırlanır." },
  { title: "Dil", subtitle: "Türkçe ve çevirileri", content: "Metinler çevrilir, tarihler ve sayılar yerelleşir; sağdan sola diller aynalanır." },
  { title: "Bildirimler", subtitle: "Ne zaman haber verelim?", content: "Önemli olanlar anında, gerisi günün özetinde. İzinler tarayıcıdan bir kez istenir." },
]

function Welcome() {
  let $step = 0
  let $role = "dev"
  const panels = [
    <div class="sc-dt-panel">
      <p class="sc-dt-lead">Seni en iyi ne anlatır?</p>
      <Tabs variant="pill" bind:value={$role} label="Rolün" tabs={ROLES.map((r) => ({ id: r.id, label: () => t(r.label), content: () => <p class="sc-dt-role">{r.text}</p> }))} />
    </div>,
    <div class="sc-dt-panel">
      <p class="sc-dt-lead">Birkaç tercih, sonra hazırsın.</p>
      <Accordion items={SETUP.map((s) => ({ title: () => t(s.title), subtitle: () => t(s.subtitle), content: <p class="sc-dt-role">{s.content}</p> }))} open={[0]} variant="contained" />
    </div>,
    <div class="sc-dt-panel sc-dt-ready">
      <span class="sc-dt-big">Hazırsın.</span>
      <p class="sc-dt-role">{() => t`${t(ROLES.find((r) => r.id === $role)?.label ?? "")} olarak başlıyorsun. Bitir'e bas, gerisi bizde.`}</p>
    </div>,
  ]
  return <section class="sc-sec" aria-labelledby="sc-dt-flow-h">
    <Head id="sc-dt-flow-h" kicker="Akış" color="brand-blue" title="Adım, sekme ve açılır bölümlerle akışlar" example={t`Karşılama akışı, üç adımda`}
      lead="Adımlar, sekmeler ve açılır bölümler birlikte: geçişte vurgu bir adımdan ötekine akar, panel geçmişe kayarken yenisi gelecekten gelir." />
    <Reveal class="sc-dt-flow sc-card" effect="up">
      <Stepper steps={[{ title: () => t`Sen`, description: () => t`Rolünü seç` }, { title: () => t`Tercihler`, description: () => t`Tema, dil, bildirim` }, { title: () => t`Hazır`, description: () => t`Başla` }]}
        current={$step} onSelect={(i: number) => { $step = i }} panels={panels} finishLabel={t`Bitir`}
        onFinish={() => { toast("Hoş geldin! Her şey hazır.", { kind: "success" }); $step = 0 }} />
    </Reveal>
  </section>
}

export default function MoreData() {
  return <>
    <DataTableSection />
    <Board />
    <Dates />
    <Files />
    <Welcome />
  </>
}
