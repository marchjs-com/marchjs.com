// Speed: how a March app loads (routes and lazy() parts arrive when needed, the address changes on the click, every load
// is announced, the build reports sizes, an optional service worker caches). Each topic is an example in MarchIDE's
// example layout: the example runs in a preview frame of its own, not in this site, so it cannot show the site's own
// loads; each one is a small app that shows the same mechanism on itself.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde, type ExampleFile } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/speed.ts";

// ------------------------------------------------------------------ shared CSS
const MUTED_CSS = `.muted { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
`
const NAV_CSS = `/* the app's links: Link marks the current one with the class "active" and aria-current="page" */
.nav { display: flex; flex-wrap: wrap; gap: var(--m-space-1); padding: var(--m-space-1); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-bg-subtle); }
.nav a { padding: var(--m-space-1) var(--m-space-3); border-radius: var(--m-radius-1); color: inherit; text-decoration: none; }
.nav a.active { background: var(--m-primary-soft); color: var(--m-primary); font-weight: 600; }
.page { min-block-size: 12rem; padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); }
.page h3 { margin: 0; }
`
const LOG_CSS = `/* the timeline: one line per event */
.log { display: grid; gap: var(--m-space-1); min-block-size: 6rem; margin: 0; padding: 0; list-style: none; font-size: var(--m-text-sm); font-variant-numeric: tabular-nums; }
.log li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-inline-size: 0; overflow-wrap: anywhere; }
`

// ------------------------------------------------------------------ slow-3g
const SLOW_TSX = `import { effect, onCleanup, untrack } from 'march'
import { Badge, Button, Field, Segmented, Stack } from 'march/ui'
import { lazy, skeleton, onLoad, setLoadDelay, type LoadEvent } from 'march/lazy'
import { createRouter, Router, Link, path, navigating, type RouteTable } from 'march/router'

// Pretend network speeds. setLoadDelay() is March's own slow-network switch for demos and tests: every route chunk
// and lazy() part waits this long before it loads. A real app never calls it.
const SPEEDS: Record<string, number> = { fast: 0, '4g': 300, '3g': 1600, '2g': 3500 }
const SPEED_OPTIONS = [
  { value: 'fast', label: 'Hızlı' },
  { value: '4g', label: '4G · 0,3 sn' },
  { value: '3g', label: '3G · 1,6 sn' },
  { value: '2g', label: '2G · 3,5 sn' },
]

type Tone = 'neutral' | 'success' | 'danger'
type Arrival = { at: number; text: string; tone: Tone }

// The first page is part of the entry bundle: it draws without waiting
function Home() {
  return <Stack gap={2}>
    <h3>Ana sayfa</h3>
    <p class="muted">Giriş paketinin içinde, beklemeden çizilir. Rapor ya da Ekip bağlantısına tıkla.</p>
  </Stack>
}

function Team() {
  return <Stack gap={2}>
    <h3>Ekip</h3>
    <ol class="people">{['Ayşe · tasarım', 'Mert · arka uç', 'Zeynep · ürün'].map((p) => <li>{p}</li>)}</ol>
  </Stack>
}

// A heavy component: in an app it lives in its own file and arrives as its own part
function SalesChart() {
  const months = [40, 65, 52, 80, 71, 94]
  return <div class="bars" role="img" aria-label="Aylık satış grafiği">{months.map((v) => <span class="bar" style={{ height: v + '%' }} />)}</div>
}

// The routes, made again on every cold start: new loaders, so nothing is in March's chunk cache yet.
// In an app a route is a file: '/report': () => import('./pages/report.tsx'). Here the "file" is a component of
// this module, handed over by a promise, so the wait you see is only the simulated network.
function makeRoutes(): RouteTable {
  // lazy(): the chart keeps its place (9rem, nothing jumps) and shows a chart-shaped skeleton until its part arrives
  const Chart = lazy(() => Promise.resolve({ default: SalesChart }), { placeholder: 'chart', height: '9rem' })
  const Report = () => <Stack gap={2}>
    <h3>Rapor</h3>
    <p class="muted">Sayfa kendi parçasıyla geldi; grafik ayrı bir parça, sayfadan sonra gelir.</p>
    <Chart />
  </Stack>
  return {
    '/': { component: Home },
    '/report': () => Promise.resolve({ default: Report }),
    // a route can bring its own skeleton; the other routes use the Router's
    '/team': { load: () => Promise.resolve({ default: Team }), skeleton: () => skeleton('text') },
  }
}

// The app: links and the router's outlet. prefetch="none" because by default a link downloads its page as soon as the
// pointer is over it, and here we want to see the wait.
function App() {
  const router = createRouter({ routes: makeRoutes() })
  onCleanup(() => router.dispose())
  return <Stack gap={2}>
    <nav class="nav" aria-label="Sayfalar">
      <Link href="/" exact prefetch="none">Ana sayfa</Link>
      <Link href="/report" prefetch="none">Rapor</Link>
      <Link href="/team" prefetch="none">Ekip</Link>
    </nav>
    <div class="page"><Router skeleton={() => skeleton('card')} /></div>
  </Stack>
}

export function SlowNetwork() {
  let $speed = '3g'
  let $run = 1
  let $log: Arrival[] = []
  effect(() => setLoadDelay(SPEEDS[$speed] ?? 0))
  onCleanup(() => setLoadDelay(0))
  // onLoad hears every load March makes (routes, lazy parts, requests): when each was asked for and when it arrived.
  // Times count from the last click on a link.
  let t0 = performance.now()
  const off = onLoad((e: LoadEvent) => {
    if (e.kind !== 'route' && e.kind !== 'part') return
    if (e.kind === 'route' && e.type === 'start') t0 = performance.now()
    const what = e.kind === 'route' ? 'sayfa ' + path() : 'grafik parçası'
    const text = e.type === 'start' ? what + ' istendi' : what + (e.ok ? ' geldi' : ' gelmedi')
    const tone: Tone = e.type === 'start' ? 'neutral' : e.ok ? 'success' : 'danger'
    $log = [...$log, { at: Math.round(performance.now() - t0), text, tone }].slice(-8)
  })
  onCleanup(off)
  const coldStart = () => { $log = []; $run++ }
  return <Stack gap={3}>
    <Field label="Ağ hızı (benzetim)"><Segmented bind:value={$speed} options={SPEED_OPTIONS} /></Field>
    {() => ($run ? untrack(() => <App />) : null)}
    <Stack direction="row" gap={2} align="center" wrap>
      {() => (navigating() ? <Badge tone="warn" dot>Sayfa yükleniyor…</Badge> : <Badge tone="success" dot>Hazır</Badge>)}
      <Button variant="ghost" size="sm" on:click={coldStart}>Soğuk başlangıç (önbelleği boşalt)</Button>
    </Stack>
    <ol class="log" aria-live="polite">{() => $log.length ? $log.map((r) => <li>
      <Badge tone={r.tone}>{'+' + r.at + ' ms'}</Badge>
      <span>{r.text}</span>
    </li>) : <li class="muted">Bir bağlantıya tıkla: her yükleme burada zamanıyla görünür.</li>}</ol>
  </Stack>
}
`
const SLOW_CSS = `${MUTED_CSS}${NAV_CSS}${LOG_CSS}.people { margin: 0; padding-inline-start: var(--m-space-5); }
/* the chart part: six bars */
.bars { display: flex; align-items: flex-end; gap: var(--m-space-2); block-size: 9rem; }
.bar { flex: 1; border-radius: var(--m-radius-1) var(--m-radius-1) 0 0; background: var(--m-primary); }
`

// ------------------------------------------------------------------ instant
const INSTANT_TSX = `import { effect, onCleanup, untrack } from 'march'
import { Badge, Button, Field, Slider, Stack, Toggle } from 'march/ui'
import { skeleton } from 'march/lazy'
import { createRouter, Router, Link, path, navigating, onRouteChange, type RouteTable } from 'march/router'

type Tone = 'neutral' | 'info' | 'warn' | 'success'
type Step = { at: number; text: string; tone: Tone }
type Hover = 'hover' | 'none'

const PAGES = [
  { href: '/inbox', label: 'Gelen kutusu', body: '12 okunmamış ileti' },
  { href: '/calendar', label: 'Takvim', body: 'Bugün 3 toplantı' },
  { href: '/files', label: 'Dosyalar', body: '48 dosya, 2 paylaşılan klasör' },
]

// stands for the network: the time a page chunk takes to download
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

// One loader per page, made again on every cold start (March caches a loaded page by its loader).
// In an app: '/inbox': () => import('./pages/inbox.tsx').
function makeRoutes(delay: () => number): RouteTable {
  const routes: RouteTable = { '/': { component: () => <p class="muted">Soldan bir sayfa seç.</p> } }
  for (const p of PAGES) {
    const Page = () => <Stack gap={1}><h3>{p.label}</h3><p class="muted">{p.body}</p></Stack>
    routes[p.href] = () => wait(delay()).then(() => ({ default: Page }))
  }
  return routes
}

// The app shell: the menu and the address stay; only the page area waits for its chunk
function App(props: { delay: () => number; prefetch: Hover; onPress: () => void }) {
  const router = createRouter({ routes: makeRoutes(props.delay) })
  onCleanup(() => router.dispose())
  return <div class="app">
    <nav class="side" aria-label="Sayfalar" on:pointerdown={props.onPress} on:keydown={props.onPress}>
      {PAGES.map((p) => <Link href={p.href} prefetch={props.prefetch}>{p.label}</Link>)}
    </nav>
    <div class="main">
      <div class="address">{() => 'uygulama.com' + path()}</div>
      <div class="page"><Router skeleton={() => skeleton('text')} /></div>
    </div>
  </div>
}

export function InstantNav() {
  let $delay = 1200
  let $prefetch = false
  let $run = 1
  let $steps: Step[] = []
  // times are measured from the press on a link
  let t0 = 0, armed = false, waiting = ''
  const note = (text: string, tone: Tone) => { $steps = [...$steps, { at: Math.round(performance.now() - t0), text, tone }].slice(-8) }
  const press = () => { t0 = performance.now(); armed = true }
  // the address and the active link change on the click itself, before the page has arrived
  effect(() => {
    const p = path()
    untrack(() => {
      if (!armed) return
      armed = false
      // a new click while a page is still on its way: the router drops the older one, only the last page opens
      if (waiting && waiting !== p) note('vazgeçildi: ' + waiting, 'warn')
      waiting = p
      note('adres ve etkin bağlantı: ' + p, 'info')
    })
  })
  // the page is drawn: the router's match changes once the page is here
  onRouteChange((m) => { if (waiting && m) { note('sayfa çizildi: ' + m.path, 'success'); waiting = '' } })
  const coldStart = () => { $steps = []; waiting = ''; $run++ }
  return <Stack gap={3}>
    {() => {
      const mode: Hover = $prefetch ? 'hover' : 'none'
      return $run ? untrack(() => <App delay={() => $delay} prefetch={mode} onPress={press} />) : null
    }}
    <Stack direction="row" gap={3} align="center" wrap>
      <Field label={() => 'Sayfa gecikmesi: ' + $delay + ' ms'}><Slider bind:value={$delay} min={0} max={3000} step={100} /></Field>
      <Toggle bind:value={$prefetch} label="Üzerine gelince önceden indir" />
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      {() => (navigating() ? <Badge tone="warn" dot>Sayfa yolda</Badge> : <Badge tone="success" dot>Hazır</Badge>)}
      <Button variant="ghost" size="sm" on:click={coldStart}>Soğuk başlangıç</Button>
    </Stack>
    <ol class="log" aria-live="polite">{() => $steps.length ? $steps.map((s) => <li>
      <Badge tone={s.tone}>{'+' + s.at + ' ms'}</Badge>
      <span>{s.text}</span>
    </li>) : <li class="muted">Bir sayfaya tıkla: neyin ne zaman değiştiği burada görünür.</li>}</ol>
  </Stack>
}
`
const INSTANT_CSS = `${MUTED_CSS}${LOG_CSS}.app { display: grid; grid-template-columns: minmax(8rem, 10rem) 1fr; gap: var(--m-space-3); }
/* the side menu: Link gives the current page the class "active", and aria-busy while it is slow to arrive */
.side { display: grid; align-content: start; gap: var(--m-space-1); }
.side a { padding: var(--m-space-2) var(--m-space-3); border-radius: var(--m-radius-2); color: inherit; text-decoration: none; }
.side a.active { background: var(--m-primary-soft); color: var(--m-primary); font-weight: 600; }
.main { display: grid; gap: var(--m-space-2); min-inline-size: 0; }
.address { padding: var(--m-space-1) var(--m-space-3); border: 1px solid var(--m-border); border-radius: 999px; background: var(--m-bg-subtle); font-family: var(--m-font-mono, monospace); font-size: var(--m-text-sm); overflow-wrap: anywhere; }
.page { min-block-size: 7rem; padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); }
.page h3 { margin: 0; }
`

// ------------------------------------------------------------------ parts
const PARTS_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Grid, Stack, Toggle } from 'march/ui'
import { lazy, onLoad, trackLoad, loadsActive, type LoadEvent } from 'march/lazy'
import { Table, type Column } from 'march/table'

type State = 'waiting' | 'loading' | 'loaded' | 'failed'
type Tone = 'neutral' | 'info' | 'success' | 'danger'
type Unit = { name: string; when: string; state: State; took: number | null }

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
// the broken part works again once the "server is fixed"
let fixed = false

// Each part stands for a component in a file of its own. In a built app the compiler names every lazy() loader after
// its module, so onLoad reports key 'src/MapView.tsx'. In this one-file example a loader announces itself by name with
// trackLoad; background: true because lazy() already counts the same load in loadsActive().
function part(name: string, ms: number, view: () => unknown, breaks = false) {
  return () => trackLoad(wait(ms).then(() => {
    if (breaks && !fixed) throw new Error(name + ': dosya bulunamadı')
    return { default: view }
  }), { kind: 'part', key: name, background: true })
}

const Chart = lazy(part('Grafik', 900, () => <div class="bars" role="img" aria-label="Grafik">{[30, 70, 50, 90].map((v) => <span class="bar" style={{ height: v + '%' }} />)}</div>),
  { when: 'immediate', placeholder: 'chart', height: '6rem' })
const Comments = lazy(part('Yorumlar', 700, () => <ol class="comments"><li>Harika iş!</li><li>Yarın bakarım.</li></ol>),
  { when: 'interaction', placeholder: 'text', height: '6rem' })
const MapView = lazy(part('Harita', 1400, () => <div class="map" role="img" aria-label="Harita">İstanbul</div>),
  { when: 'visible', placeholder: 'card', height: '6rem' })
const Calendar = lazy(part('Takvim', 1200, () => <p>Pazartesi: 3 toplantı</p>), { placeholder: 'text', height: '3rem' })
// retries: 0 shows the failure at once (by default lazy() tries three more times before it gives up)
const Broken = lazy(part('Bozuk parça', 600, () => <p>Sunucu düzeldi, parça geldi.</p>, true), { retries: 0, placeholder: 'block', height: '3rem' })

const UNITS = [
  { name: 'Grafik', when: 'ilk çizimde', comp: Chart },
  { name: 'Yorumlar', when: 'üzerine gelince', comp: Comments },
  { name: 'Harita', when: 'görününce', comp: MapView },
  { name: 'Takvim', when: 'gösterilince ya da önceden', comp: Calendar },
  { name: 'Bozuk parça', when: 'ilk çizimde', comp: Broken },
]
const STATE_TEXT: Record<State, string> = { waiting: 'bekliyor', loading: 'iniyor…', loaded: 'indi', failed: 'gelmedi' }
const STATE_TONE: Record<State, Tone> = { waiting: 'neutral', loading: 'info', loaded: 'success', failed: 'danger' }
const COLUMNS: Column<Unit>[] = [
  { key: 'name', label: 'Parça' },
  { key: 'when', label: 'Ne zaman iner' },
  { key: 'state', label: 'Durum', render: (u: Unit) => <Badge tone={STATE_TONE[u.state]} dot>{STATE_TEXT[u.state]}</Badge> },
  { key: 'took', label: 'Süre', align: 'end', render: (u: Unit) => (u.took === null ? '—' : u.took + ' ms') },
]

export function Parts() {
  // a part that is already here (the preview drawn again) starts as loaded
  let $units: Unit[] = UNITS.map((u) => ({ name: u.name, when: u.when, state: (u.comp.loaded ? 'loaded' : 'waiting') as State, took: null }))
  let $active = 0
  let $calendar = false
  const set = (name: string, state: State, took: number | null) => { $units = $units.map((u) => (u.name === name ? { ...u, state, took } : u)) }
  // every load March makes is announced: a start, then an end (ok or not)
  const off = onLoad((e: LoadEvent) => {
    $active = loadsActive()
    if (e.kind !== 'part' || !e.key) return
    if (e.type === 'start') set(e.key, 'loading', null)
    else set(e.key, e.ok ? 'loaded' : 'failed', e.ms ?? null)
  })
  onCleanup(off)
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <Badge tone="success">{() => $units.filter((u) => u.state === 'loaded').length + ' / ' + $units.length + ' parça indi'}</Badge>
      <Badge tone={() => ($active ? 'info' : 'neutral')}>{() => 'şu an inen: ' + $active}</Badge>
    </Stack>
    <Table rows={() => $units} columns={COLUMNS} rowKey="name" layout="table" paging={false} search={false} toolbar={false} caption="Tembel parçalar" />
    <Grid cols={2} gap={3} min="14rem">
      <Card title="Grafik" subtitle="when: immediate"><Chart /></Card>
      <Card title="Yorumlar" subtitle="when: interaction · üzerine gel"><Comments /></Card>
      <Card title="Harita" subtitle="when: visible · aşağı kaydır">
        <div class="scroller" tabindex="0" role="region" aria-label="Kaydırılan alan">
          <p class="muted spacer">Aşağı kaydır: harita görününce iner.</p>
          <MapView />
        </div>
      </Card>
      <Card title="Takvim" subtitle="preload()">
        <Stack gap={2}>
          <Stack direction="row" gap={2} wrap>
            <Button size="sm" variant="secondary" on:click={() => { void Calendar.preload() }}>Önceden indir</Button>
            <Toggle bind:value={$calendar} label="Göster" />
          </Stack>
          {() => ($calendar ? <Calendar /> : <p class="muted">Gizli: önceden indirirsen gösterince beklemez.</p>)}
        </Stack>
      </Card>
      <Card title="Bozuk parça" subtitle="retries: 0">
        <Stack gap={2}>
          <Toggle value={fixed} onChange={(v: boolean) => { fixed = v }} label="Sunucu düzeldi" />
          <Broken />
        </Stack>
      </Card>
    </Grid>
  </Stack>
}
`
const PARTS_CSS = `${MUTED_CSS}.bars { display: flex; align-items: flex-end; gap: var(--m-space-2); block-size: 6rem; }
.bar { flex: 1; border-radius: var(--m-radius-1) var(--m-radius-1) 0 0; background: var(--m-primary); }
.comments { margin: 0; padding-inline-start: var(--m-space-5); }
/* a box to scroll: the map is below its fold */
.scroller { block-size: 8rem; overflow: auto; border: 1px dashed var(--m-border); border-radius: var(--m-radius-2); padding: var(--m-space-2); }
.spacer { block-size: 9rem; }
.map { display: grid; place-items: center; block-size: 6rem; border-radius: var(--m-radius-2); background: var(--m-primary-soft); color: var(--m-primary); font-weight: 600; }
`

// ------------------------------------------------------------------ network-log
const NETLOG_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Stack, Toggle } from 'march/ui'
import { Table, type Column } from 'march/table'

type Source = 'ağ' | 'önbellek' | 'gizli'
type Tone = 'warn' | 'success' | 'neutral'
type Entry = { id: number; at: number; file: string; kind: string; bytes: number; body: number; took: number; mine: boolean }

const kb = (n: number) => (n >= 1024 ? (n / 1024).toFixed(1) + ' KB' : n + ' B')
// the file name, and the host when it is another origin (the CDN March comes from)
const fileOf = (url: string) => {
  const u = new URL(url)
  return (u.pathname.split('/').pop() || u.host) + (u.origin === location.origin ? '' : ' · ' + u.host)
}
// transferSize is what came over the wire: 0 with a body means the browser cache answered; both 0 means another origin
// that does not let the page read its timing (no Timing-Allow-Origin header)
const source = (e: Entry): Source => (e.bytes > 0 ? 'ağ' : e.body > 0 ? 'önbellek' : 'gizli')
const TONE: Record<Source, Tone> = { 'ağ': 'warn', 'önbellek': 'success', 'gizli': 'neutral' }

// files beside the preview page, to load on demand
const USERS = '../demo-api/users.json'
const API_INDEX = '../api/index.tr.json'

const COLUMNS: Column<Entry>[] = [
  { key: 'at', label: 'ms', align: 'end' },
  { key: 'file', label: 'Dosya' },
  { key: 'kind', label: 'Tür' },
  { key: 'bytes', label: 'Boyut', align: 'end', render: (e: Entry) => (source(e) === 'ağ' ? kb(e.bytes) : source(e) === 'önbellek' ? kb(e.body) : '—') },
  { key: 'took', label: 'Süre', align: 'end', render: (e: Entry) => e.took + ' ms' },
  { key: 'id', label: 'Kaynak', render: (e: Entry) => <Badge tone={TONE[source(e)]}>{source(e)}</Badge> },
]

export function NetworkLog() {
  let $rows: Entry[] = []
  let $all = true
  let seq = 0
  const started = performance.now()
  const add = (list: PerformanceResourceTiming[]) => {
    const next = list.map((r) => ({ id: ++seq, at: Math.round(r.startTime), file: fileOf(r.name), kind: r.initiatorType, bytes: r.transferSize, body: r.encodedBodySize, took: Math.round(r.duration), mine: r.startTime >= started }))
    $rows = [...next.reverse(), ...$rows].slice(0, 150)
  }
  // The browser reports every file this frame loads. buffered: true also hands over the ones loaded before we
  // started listening: the preview page itself and the parts of March it needed.
  const po = new PerformanceObserver((l) => add(l.getEntries() as PerformanceResourceTiming[]))
  po.observe({ type: 'resource', buffered: true })
  onCleanup(() => po.disconnect())
  // read the whole body: the entry is written once the response has fully arrived
  const get = (url: string, init?: RequestInit) => { void fetch(url, init).then((r) => r.arrayBuffer(), () => undefined) }
  const shown = () => ($all ? $rows : $rows.filter((r) => r.mine))
  const total = () => shown().filter((r) => source(r) === 'ağ').reduce((s, r) => s + r.bytes, 0)
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" size="sm" on:click={() => get(USERS)}>users.json getir</Button>
      <Button size="sm" on:click={() => get(USERS, { cache: 'reload' })}>Önbelleği atlayarak</Button>
      <Button size="sm" on:click={() => get(API_INDEX)}>Büyük dosya (API dizini)</Button>
      <Button size="sm" on:click={() => { get(USERS); get(API_INDEX) }}>İkisi birlikte</Button>
      <Button size="sm" variant="ghost" on:click={() => { $rows = [] }}>Temizle</Button>
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <Badge>{() => shown().length + ' dosya'}</Badge>
      <Badge tone="warn">{() => 'ağdan ' + kb(total())}</Badge>
      <Badge tone="success">{() => shown().filter((r) => source(r) === 'önbellek').length + ' önbellekten'}</Badge>
      <Toggle bind:value={$all} label="Önizlemenin açılışta yüklediklerini de göster" />
    </Stack>
    <Table rows={shown} columns={COLUMNS} rowKey="id" layout="table" paging={false} search={false} toolbar={false} caption="Yüklenen dosyalar" empty="Henüz dosya yok: bir düğmeye bas." />
  </Stack>
}
`
const NETLOG_CSS = MUTED_CSS

// ------------------------------------------------------------------ route-size
const SIZE_TSX = `import { Badge, CodeView, Field, Segmented, Slider, Stack, Toggle } from 'march/ui'
import { Table, type Column } from 'march/table'

type ReportRow = { name: string; js: number; css: number; files: number }
type Report = { entry: ReportRow; routes: ReportRow[]; parts: ReportRow[] }
type State = 'over' | 'near' | 'ok'
type Sized = ReportRow & { kind: string }
type Row = Sized & { limit: number; state: State }

// A sample of march-report.json, the file march build writes beside index.html on every build (gzip sizes in bytes):
// the entry, every route by its path and every lazy part by its module. The real report also carries each row's
// limit and whether it is over; here the sliders below work that out, so you can try budgets.
const REPORT: Report = {
  entry: { name: 'index.html', js: 14540, css: 3180, files: 2 },
  routes: [
    { name: '/', js: 6210, css: 820, files: 2 },
    { name: '/products', js: 21480, css: 2400, files: 3 },
    { name: '/products/:id', js: 9930, css: 1100, files: 2 },
    { name: '/cart', js: 12750, css: 1500, files: 2 },
    { name: '/reports', js: 58900, css: 4100, files: 4 },
    { name: '/settings', js: 17320, css: 1900, files: 2 },
  ],
  parts: [
    { name: 'src/components/SalesChart.tsx', js: 23800, css: 1200, files: 2 },
    { name: 'src/components/MapView.tsx', js: 27100, css: 2600, files: 2 },
    { name: 'locale/en.json', js: 4800, css: 0, files: 1 },
  ],
}
const ALL: Sized[] = [
  { ...REPORT.entry, kind: 'giriş' },
  ...REPORT.routes.map((r) => ({ ...r, kind: 'sayfa' })),
  ...REPORT.parts.map((r) => ({ ...r, kind: 'parça' })),
]
const MAX = Math.max(...ALL.map((r) => r.js))
const kb = (n: number) => (n / 1024).toFixed(1) + ' KB'
const NL = String.fromCharCode(10)
const RANK: Record<State, number> = { over: 0, near: 1, ok: 2 }

const COLUMNS: Column<Row>[] = [
  { key: 'state', label: 'Durum', render: (r: Row) => (r.state === 'over' ? <Badge tone="danger">{'aştı +' + kb(r.js - r.limit)}</Badge>
    : r.state === 'near' ? <Badge tone="warn">{'sınırda %' + Math.round((r.js / r.limit) * 100)}</Badge> : <Badge tone="success">bütçe içinde</Badge>) },
  { key: 'name', label: 'Ad', render: (r: Row) => <code>{r.name}</code> },
  { key: 'kind', label: 'Tür' },
  // the bar: this row's JavaScript against the largest one
  { key: 'js', label: 'JS (gzip)', render: (r: Row) => <div class="size">
    <span class="track"><span class={'fill ' + r.state} style={{ width: (r.js / MAX) * 100 + '%' }} /></span>
    <span class="num">{kb(r.js)}</span>
  </div> },
  { key: 'css', label: 'CSS (gzip)', align: 'end', render: (r: Row) => kb(r.css) },
  { key: 'limit', label: 'Bütçe', align: 'end', render: (r: Row) => kb(r.limit) },
  { key: 'files', label: 'İstek', align: 'end' },
]

export function RouteSizes() {
  let $entry = 15
  let $route = 60
  let $part = 25
  let $onlyOver = false
  let $sort = 'size'
  const rows = (): Row[] => {
    const limits: Record<string, number> = { 'giriş': $entry * 1024, 'sayfa': $route * 1024, 'parça': $part * 1024 }
    // the budget applies to each row on its own, and only to its JavaScript (CSS is shown for information)
    const all = ALL.map((r) => {
      const limit = limits[r.kind] ?? Infinity
      const state: State = r.js > limit ? 'over' : r.js >= limit * 0.9 ? 'near' : 'ok'
      return { ...r, limit, state }
    })
    const shown = $onlyOver ? all.filter((r) => r.state !== 'ok') : all
    return shown.sort((a, b) => ($sort === 'state' ? RANK[a.state] - RANK[b.state] : 0) || b.js - a.js)
  }
  const over = () => rows().filter((r) => r.state === 'over').length
  // the same budget in march.config.js: with fail: true the build stops and names the row that is over
  const config = () => ['// march.config.js', 'export default {', '  budget: { entry: ' + $entry + ' * 1024, route: ' + $route + ' * 1024, part: ' + $part + ' * 1024, fail: true },', '}'].join(NL)
  return <Stack gap={3}>
    <Stack direction="row" gap={3} wrap>
      <Field label={() => 'Giriş bütçesi: ' + $entry + ' KB'}><Slider bind:value={$entry} min={5} max={30} step={1} /></Field>
      <Field label={() => 'Sayfa bütçesi: ' + $route + ' KB'}><Slider bind:value={$route} min={10} max={80} step={1} /></Field>
      <Field label={() => 'Parça bütçesi: ' + $part + ' KB'}><Slider bind:value={$part} min={5} max={40} step={1} /></Field>
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <Badge tone={() => (over() ? 'danger' : 'success')}>{() => (over() ? over() + ' satır bütçeyi aşıyor: derleme durur' : 'Hepsi bütçe içinde')}</Badge>
      <Segmented bind:value={$sort} size="sm" aria-label="Sıra" options={[{ value: 'size', label: 'Boyuta göre' }, { value: 'state', label: 'Önce aşanlar' }]} />
      <Toggle bind:value={$onlyOver} label="Yalnız aşan ve sınırdakiler" />
    </Stack>
    <Table rows={rows} columns={COLUMNS} rowKey="name" layout="table" paging={false} search={false} toolbar={false} caption="march-report.json" empty="Aşan ya da sınırda satır yok." />
    <CodeView code={config} lang="js" label="Bu bütçe march.config.js içinde" />
  </Stack>
}
`
const SIZE_CSS = `${MUTED_CSS}/* the size bar: a track, a fill coloured by the row's budget state, the number */
.size { display: flex; align-items: center; gap: var(--m-space-2); min-inline-size: 10rem; }
.track { flex: 1; block-size: .5rem; border-radius: 999px; background: var(--m-bg-subtle); overflow: hidden; }
.fill { display: block; block-size: 100%; border-radius: inherit; background: var(--m-success); }
.fill.near { background: var(--m-warn); }
.fill.over { background: var(--m-danger); }
.num { min-inline-size: 4.5rem; text-align: end; font-variant-numeric: tabular-nums; }
`

// ------------------------------------------------------------------ offline
const OFFLINE_TSX = `import { Badge, Button, CodeView, KeyValue, Stack } from 'march/ui'
import { registerServiceWorker, unregisterServiceWorker, applyUpdate, swState } from 'march/sw'

type SwState = ReturnType<typeof swState>
type Tone = 'neutral' | 'info' | 'success' | 'warn' | 'danger'

// What each state of swState means (a signal: whatever reads it redraws when it changes)
const STATES: Record<SwState, string> = {
  off: 'kapalı: registerServiceWorker() henüz çağrılmadı',
  unsupported: 'bu ortamda yok (file:// ya da eski tarayıcı)',
  installing: 'kuruluyor: sw.js indiriliyor',
  ready: 'etkin: parçalar önbellekten açılır, sayfa ağ olmadan da gelir',
  update: 'yeni sürüm bekliyor: applyUpdate() ile geçilir',
  blocked: 'CSP engelledi: trusted-types march-sw gerekir',
  error: 'kaydedilemedi: sayfanın yanında sw.js yok ya da çalışmadı',
}
const TONE: Record<SwState, Tone> = { off: 'neutral', unsupported: 'neutral', installing: 'info', ready: 'success', update: 'warn', blocked: 'danger', error: 'danger' }

// multi-line code for the CodeViews: one string per line, joined with a line break
const NL = String.fromCharCode(10)
const CONFIG = ['// march.config.js', 'export default {', '  sw: true,   // march build writes sw.js beside index.html', '}'].join(NL)
const SETUP = [
  "import { registerServiceWorker, applyUpdate } from 'march/sw'",
  '',
  '// once, at start-up: the worker caches each chunk the first time it arrives',
  'registerServiceWorker({',
  "  onUpdate: () => toast('Yeni sürüm hazır', { action: { label: 'Yenile', onClick: applyUpdate } }),",
  '})',
].join(NL)

export function Offline() {
  let $caches: string[] = []
  // the caches of this origin (March names its own march-...)
  const readCaches = async () => { $caches = 'caches' in window ? await caches.keys() : [] }
  void readCaches()
  // The preview has no sw.js beside its page, so here this ends in "error": the honest answer for this frame.
  // In your build (sw: true) the same call reaches "ready".
  const register = async () => { await registerServiceWorker({ onReady: () => { void readCaches() } }); void readCaches() }
  const remove = async () => { await unregisterServiceWorker(); void readCaches() }
  const on = () => swState() === 'ready' || swState() === 'update'
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <span>Durum:</span>
      <Badge tone={() => TONE[swState()]} dot>{() => swState()}</Badge>
      <span class="muted">{() => STATES[swState()]}</span>
    </Stack>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" size="sm" disabled={() => on() || swState() === 'installing'} on:click={register}>registerServiceWorker()</Button>
      <Button size="sm" disabled={() => swState() !== 'update'} on:click={() => applyUpdate()}>applyUpdate()</Button>
      <Button size="sm" variant="ghost" disabled={() => !on()} on:click={remove}>unregisterServiceWorker()</Button>
    </Stack>
    <KeyValue columns={2} items={[
      { label: 'Service worker desteği', value: 'serviceWorker' in navigator ? 'var' : 'yok' },
      { label: 'Adres', value: location.protocol + '//' + location.host },
      { label: 'Çerçevede mi', value: window !== window.top ? 'evet: bu önizleme bir iframe' : 'hayır' },
      { label: 'Önbellekler', value: () => ($caches.length ? $caches.join(', ') : 'yok') },
    ]} />
    <KeyValue columns={1} items={(Object.keys(STATES) as SwState[]).map((s) => ({ label: <code>{s}</code>, value: STATES[s] }))} />
    <CodeView code={CONFIG} lang="js" label="Açmak: march.config.js" />
    <CodeView code={SETUP} lang="ts" label="Kaydetmek: uygulamanın girişinde" />
  </Stack>
}
`
const OFFLINE_CSS = MUTED_CSS

const example = (id: string, title: string, text: unknown, label: string, files: ExampleFile[]) =>
  <CodePanel id={id} title={title} text={text}><div class="cp-tall"><ExampleIde label={label} files={files} /></div></CodePanel>

export default function Speed(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "slow-3g": () => example("yavas-3g", "Yavaş 3G: sayfalar ve parçalar ne zaman gelir",
      <>
        <p>Örnek, üç sayfalı küçük bir uygulama: Ana sayfa giriş paketinde, Rapor ve Ekip kendi parçalarıyla gelir, Rapor'un içindeki grafik de ayrı bir <code>lazy()</code> parçasıdır. Ağ hızını seçince <code>setLoadDelay</code> her sayfayı ve parçayı yüklenmeden önce o kadar bekletir; bu, demo ve testler için March'ın kendi yavaş ağ anahtarıdır.</p>
        <p>3G'yi seç ve Rapor'a tıkla: önce sayfanın iskeleti, sonra sayfa, en son grafiğin iskeleti yerine grafik gelir; altta her yüklemenin istendiği ve geldiği an <code>onLoad</code> ile yazılır. Aynı sayfaya ikinci kez git: parça önbellekte olduğu için ne bekleme ne olay vardır. "Soğuk başlangıç" önbelleği boşaltır.</p>
      </>,
      "Yavaş 3G", [{ name: "SlowNetwork.tsx", code: SLOW_TSX }, { name: "slow.css", code: SLOW_CSS }]),
    "instant": () => example("aninda-gecis", "Anında geçiş: adres tıklamada değişir",
      <>
        <p>Menüde bir sayfaya tıklayınca adres ve etkin bağlantı hemen değişir, sayfa parçası ise gecikmeyle gelir. Sayfa 100 ms içinde gelmezse yerine iskelet çizilir (menü ve adres yerinde kalır); 150 ms'yi geçerse üstte ince bir çizgi ve tıklanan bağlantıda dönen bir simge görünür. Altta, tıklamadan itibaren ölçülen zamanlar var.</p>
        <p>Gecikmeyi 2 saniyeye çek ve iki sayfaya art arda tıkla: ilki "vazgeçildi" olur, yalnız son sayfa açılır. Bir kez gelen sayfa önbellektedir. "Üzerine gelince önceden indir"i aç (March'ta varsayılan budur), soğuk başlangıç yap, bir bağlantının üzerinde biraz bekle, sonra tıkla: sayfa beklemeden açılır.</p>
      </>,
      "Anında geçiş", [{ name: "InstantNav.tsx", code: INSTANT_TSX }, { name: "instant.css", code: INSTANT_CSS }]),
    "parts": () => example("parcalar", "Canlı parça listesi",
      <>
        <p>Örnekteki beş <code>lazy()</code> parçası ve her birinin durumu: bekliyor, iniyor, indi, gelmedi. Liste March'ın yükleme olaylarından (<code>onLoad</code>, <code>trackLoad</code>, <code>loadsActive</code>) beslenir; derlenmiş bir uygulamada aynı olaylar her parçayı dosya adıyla bildirir.</p>
        <p>Grafik ilk çizimde iner. Yorumlar kartının üzerine gel, Harita kutusunu aşağı kaydır: o anda inerler. Takvim'i önce "Önceden indir" ile çek, sonra göster: beklemeden açılır. Bozuk parça hata verir ve yerinde bir yeniden dene düğmesi çıkar; "Sunucu düzeldi"yi açıp yeniden dene.</p>
      </>,
      "Parça listesi", [{ name: "Parts.tsx", code: PARTS_TSX }, { name: "parts.css", code: PARTS_CSS }]),
    "network-log": () => example("ag-paneli", "Canlı ağ paneli",
      <>
        <p>Tarayıcının <code>PerformanceObserver</code>'ı (<code>resource</code> türü) bu önizleme çerçevesinin yüklediği her dosyayı bildirir: ad, tür, aktarılan boyut, süre. Liste önizlemenin açılışta yüklediklerini de gösterir: sayfanın kendisi ve gereken March parçaları. Başka bir kökenden gelip zamanlamasını paylaşmayan dosyaların boyutu okunamaz, orada "gizli" yazar.</p>
        <p>"users.json getir"e iki kez bas: ilki ağdan gelir, ikincisi önbellekten (0 B) ya da yalnız başlıklarla doğrulanarak. "Önbelleği atlayarak" her seferinde ağa gider. Büyük dosya, boyut ve süre farkını gösterir.</p>
      </>,
      "Ağ paneli", [{ name: "NetworkLog.tsx", code: NETLOG_TSX }, { name: "network-log.css", code: NETLOG_CSS }]),
    "route-size": () => example("rota-boyutu", "Rota başına boyut (gzip)",
      <>
        <p><code>march build</code> her derlemede <code>march-report.json</code> yazar: giriş, her sayfa (yoluyla) ve her tembel parça (modülüyle) için gzip'li JS ve CSS boyutu ve indirilen dosya sayısı. Örnekteki rapor, gerçeğine benzeyen bir örnektir; tablo onu boyuta göre sıralar ve çubuklarla gösterir.</p>
        <p>Bütçeler yalnız JavaScript'e ve her satıra ayrı ayrı uygulanır. Sayfa bütçesini 55 KB'ye indir: /reports kırmızıya döner, bütçenin %90'ına yaklaşanlar sarı olur. Alttaki kod aynı bütçenin <code>march.config.js</code>'teki hâlidir; <code>fail: true</code> ile aşan satır derlemeyi durdurur ve adıyla söylenir.</p>
      </>,
      "Rota boyutu", [{ name: "RouteSizes.tsx", code: SIZE_TSX }, { name: "sizes.css", code: SIZE_CSS }]),
    "offline": () => example("cevrimdisi", "Çevrimdışı önbellek (service worker)",
      <>
        <p>İsteğe bağlı: <code>march.config.js</code> içinde <code>sw: true</code> derlemede <code>sw.js</code> yazar. Parçalar ilk gelişte önbelleğe girer, ikinci ziyarette sayfa ağ olmadan açılır, yeni sürümde eski önbellek silinir. Örnek <code>march/sw</code>'nin tamamını gösterir: <code>swState</code> sinyali ile <code>registerServiceWorker</code>, <code>applyUpdate</code> ve <code>unregisterServiceWorker</code>.</p>
        <p>Önizlemenin yanında <code>sw.js</code> yok: "registerServiceWorker()"a basınca durum önce <code>installing</code>, sonra <code>error</code> olur. Bu, çerçevenin dürüst cevabıdır; kendi derlemende aynı çağrı <code>ready</code>'ye varır. Her durumun anlamı ve açmak için gereken kod örnekte.</p>
      </>,
      "Çevrimdışı", [{ name: "Offline.tsx", code: OFFLINE_TSX }, { name: "offline.css", code: OFFLINE_CSS }]),
  }
  return <Hub section="/speed" topics={TOPICS} kicker="Temel" title="Hız" lead="Uygulama tek sayfa ama hepsi açılışta inmez: giriş paketi yalnız kabuk ve yönlendiricidir; her sayfa, ağır bileşen ve tema kendi parçasıdır ve gerektiğinde gelir. Bağlantının üzerine gelince parçalar önceden çekilir, boşta kalınca da sayfadaki bağlantılar. Gelen her şey önbelleğe girer. Her konu bu düzeni kendi üzerinde gösteren küçük bir uygulamadır." render={RENDER} params={props.params} />
}
