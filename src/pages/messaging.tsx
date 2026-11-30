// Messaging: parts that do not know each other talk through typed channels (march/channel). Each section is MarchIDE's
// "example" layout (the preview and the code that draws it): one module per example declares its channels at the top,
// then several small components that each use only the channel, never each other, and a live traffic log
// (channelDevtools) of every message in that preview.
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

// ------------------------------------------------------------------ the traffic log (in every example)
const TRAFFIC = `
// The live log: every message in this preview, newest first (channelDevtools.watch). It knows no channel by name; its
// watcher goes away with the component.
export function Traffic() {
  let $entries: TrafficEntry[] = channelDevtools.traffic().slice(-12).reverse()
  channelDevtools.watch((e) => { $entries = [e, ...$entries].slice(0, 12) })
  const time = (t: number) => new Date(t).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  // the payload as short JSON ('—' for a message without one)
  const show = (p: unknown) => { const s = p === undefined ? '—' : JSON.stringify(p); return s.length > 80 ? s.slice(0, 80) + '…' : s }
  return <Stack gap={2}>
    <Stack direction="row" gap={2} align="center" justify="between" wrap>
      <strong>Mesaj trafiği</strong>
      <Button size="sm" variant="ghost" on:click={() => { channelDevtools.clear(); $entries = [] }}>Temizle</Button>
    </Stack>
    {() => $entries.length
      ? <ol class="log" aria-live="polite">{$entries.map((e) => <li>
          <span class="muted">{time(e.time)}</span>
          <code>{e.name}</code>
          {e.from === 'tab' ? <Chip size="sm" m:color="brand-blue">diğer sekme</Chip> : null}
          {e.scope !== 'app' ? <Chip size="sm" m:color="brand-purple">{e.scope}</Chip> : null}
          <span class="payload">{show(e.payload)}</span>
          <span class="muted">{e.listeners} dinleyici</span>
        </li>)}</ol>
      : <Empty title="Henüz mesaj yok" description="Yukarıdaki düğmelere bas." />}
  </Stack>
}
`
// the traffic log is a dev tool: turned on in each example so the preview records even with a production build of March
const TRAFFIC_ON = `// the traffic log below is a dev tool: turn its recording on for this preview
channelDevtools.configure({ enabled: true })`
const BASE_CSS = `.muted { color: var(--m-muted); font-size: var(--m-text-sm); }
/* a short list inside a card */
.list { display: grid; gap: var(--m-space-1); margin: 0; padding: 0; list-style: none; max-block-size: 14rem; overflow: auto; }
.list li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-inline-size: 0; }
/* the traffic log */
.log { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; max-block-size: 16rem; overflow: auto; font-size: var(--m-text-sm); }
.log li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); padding: var(--m-space-1) var(--m-space-2); border-radius: var(--m-radius-1); background: var(--m-surface-2); min-inline-size: 0; }
.payload { flex: 1 1 12rem; min-inline-size: 0; overflow-wrap: anywhere; font-family: var(--m-font-mono, monospace); }
`

// ------------------------------------------------------------------ 1. the cart: three parts that do not know each other
const CART_TSX = `import { Badge, Button, Card, Chip, Empty, Grid, Stack } from 'march/ui'
import { defineChannels, of, channelDevtools, type TrafficEntry } from 'march/channel'
import { shoppingBag, plus, trash } from 'march/icons'
${TRAFFIC_ON}

// ---- channels.ts in a real app: every name and payload in one place, so a wrong name or payload does not compile.
// The parts below use only 'ch', never each other.
interface Product { id: string; name: string; price: number }
type CartState = { count: number; items: Product[] }
const ch = defineChannels({
  // a product button says "add this"; the cart decides what that means
  'cart.added': of<Product>(),
  // a message with no payload: of() with no type
  'cart.cleared': of(),
  // the cart's new state; sticky: a part that subscribes later reads the last one at once
  'cart.changed': of<CartState>({ sticky: true }),
})

const PRODUCTS: Product[] = [
  { id: 'tea', name: 'Çay', price: 45 },
  { id: 'simit', name: 'Simit', price: 20 },
  { id: 'ayran', name: 'Ayran', price: 30 },
]

// The top bar badge: listens to cart.changed, knows nothing about products or the cart.
// toSignal() turns the channel's last message into a signal, so the badge redraws by itself.
function CartBadge() {
  const cart = ch['cart.changed'].toSignal()
  return <Stack direction="row" gap={1} align="center">
    <Button size="sm" variant="ghost" icon={shoppingBag} aria-label="Sepet">Sepet</Button>
    <Badge count={() => cart()?.count ?? 0} label="ürün" />
  </Stack>
}

// Product buttons: they only emit 'cart.added'; nobody tells them who listens.
function Products() {
  return <Stack direction="row" gap={2} wrap>
    {PRODUCTS.map((p) => <Button size="sm" variant="secondary" icon={plus} on:click={() => ch['cart.added'].emit(p)}>{p.name + ' · ' + p.price + ' ₺'}</Button>)}
  </Stack>
}

// The cart is the only place that owns the cart state: it hears additions and clears, then publishes its new state.
// Listeners made inside a component are removed with it.
function Cart() {
  let $items: Product[] = ch['cart.changed'].last()?.items ?? []
  const publish = () => ch['cart.changed'].emit({ count: $items.length, items: $items })
  ch['cart.added'].on((p) => { $items = [...$items, p]; publish() })
  ch['cart.cleared'].on(() => { $items = []; publish() })
  return <Stack gap={2}>
    {() => $items.length
      ? <ul class="list">{$items.map((p) => <li>{p.name} <span class="muted">{p.price} ₺</span></li>)}</ul>
      : <p class="muted">Sepet boş.</p>}
    <strong>Toplam: {() => $items.reduce((s, p) => s + p.price, 0)} ₺</strong>
  </Stack>
}

// Somewhere else entirely: a "clear" button. emit() with no payload, as the channel was declared with of().
function ClearCart() {
  return <Button size="sm" variant="ghost" icon={trash} on:click={() => ch['cart.cleared'].emit()}>Sepeti boşalt</Button>
}

// The screen: a top bar with the badge, the products and the cart side by side.
export function Shop() {
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" justify="between" class="bar">
      <strong>Kantin</strong>
      <CartBadge />
    </Stack>
    <Grid cols={2} gap={3}>
      <Card title="Ürünler"><Products /></Card>
      <Card title="Sepet" actions={<ClearCart />}><Cart /></Card>
    </Grid>
  </Stack>
}
${TRAFFIC}`
const CART_CSS = `/* the top bar the badge sits in */
.bar { padding: var(--m-space-2) var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-bg-subtle); }
${BASE_CSS}`

// ------------------------------------------------------------------ 2. the late chart and the filtered list
const CHART_TSX = `import { computed } from 'march'
import { Button, Card, Chip, Empty, Grid, Stack } from 'march/ui'
import { BarChart } from 'march/charts'
import { lazy } from 'march/lazy'
import { defineChannels, of, channelDevtools, type TrafficEntry } from 'march/channel'
import { refresh } from 'march/icons'
${TRAFFIC_ON}

interface Sale { month: string; total: number }
type Selection = { month: string } | null
const ch = defineChannels({
  // monthly sales, sticky: the chart loads late and draws the latest at once
  'sales.updated': of<Sale[]>({ sticky: true }),
  // a bar of the chart was clicked (null: no filter); sticky, so a list drawn later starts filtered
  'chart.select': of<Selection>({ sticky: true }),
})

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz']
const CUSTOMERS = ['Ada', 'Can', 'Ece', 'Mert', 'Zeynep', 'Deniz']
const ORDERS = Array.from({ length: 18 }, (_, i) => ({ id: 1040 + i, month: MONTHS[i % 6] as string, customer: CUSTOMERS[(i * 5) % 6] as string, total: 120 + ((i * 37) % 9) * 45 }))

// The sales source: sends new data whenever it changes, long before any chart exists.
function SalesSource() {
  let $round = 0
  const make = (k: number): Sale[] => MONTHS.map((month, i) => ({ month, total: 4000 + Math.round(2600 * Math.abs(Math.sin(i * 1.3 + k))) }))
  if (!ch['sales.updated'].last()) ch['sales.updated'].emit(make(0))
  return <Stack direction="row" gap={2} align="center" wrap>
    <Button size="sm" variant="secondary" icon={refresh} on:click={() => { $round = $round + 1; ch['sales.updated'].emit(make($round)) }}>Yeni veri gönder</Button>
    <span class="muted">{() => $round} kez gönderildi</span>
  </Stack>
}

// The chart itself: it subscribes only when it is drawn and still gets the latest sales (sticky).
// A click on a bar tells everyone "this month" without knowing who listens.
function SalesChartView() {
  const sales = ch['sales.updated'].toSignal()
  const sel = ch['chart.select'].toSignal()
  return <BarChart data={sales() ?? []} x="month" y="total" series={{ total: 'Satış' }} format={['money', 'TRY'] as const} height={220}
    title={sel() ? 'Satış · seçili: ' + sel()?.month : 'Aylık satış'} legend={false}
    onSelect={(p: { datum: Sale | undefined }) => { if (p.datum) ch['chart.select'].emit({ month: p.datum.month }) }} />
}
// lazy(): in an app this is import('./SalesChart.tsx'), a chunk of its own; here a 1.2 s wait stands in for the
// network, so the chart surely arrives after the sales were sent. The placeholder keeps its space while it loads.
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const SalesChart = lazy(() => wait(1200).then(() => ({ default: SalesChartView })), { placeholder: 'chart', height: '15rem' })

// The orders list: filtered by the chart's selection; it never sees the chart.
function Orders() {
  const sel = ch['chart.select'].toSignal()
  const rows = computed(() => { const m = sel()?.month; return m ? ORDERS.filter((o) => o.month === m) : ORDERS })
  return <Stack gap={2}>
    <Stack direction="row" gap={2} align="center" justify="between" wrap>
      <span>{() => (sel() ? 'Süzgeç: ' + sel()?.month : 'Tüm siparişler') + ' · ' + rows().length}</span>
      <Button size="sm" variant="ghost" disabled={() => !sel()} on:click={() => ch['chart.select'].emit(null)}>Süzgeci kaldır</Button>
    </Stack>
    <ul class="list">{() => rows().map((o) => <li>{'#' + o.id + ' · ' + o.customer} <span class="muted">{o.month + ' · ' + o.total + ' ₺'}</span></li>)}</ul>
  </Stack>
}

export function SalesBoard() {
  // the chart is not drawn until asked for: by then the sales are already on the channel
  let $chart = false
  return <Grid cols={2} gap={3}>
    <Card title="Satış grafiği">
      <Stack gap={2}>
        <SalesSource />
        {() => ($chart ? <SalesChart /> : <div class="wait"><Button size="sm" on:click={() => { $chart = true }}>Grafiği yükle</Button></div>)}
      </Stack>
    </Card>
    <Card title="Siparişler"><Orders /></Card>
  </Grid>
}
${TRAFFIC}`
const CHART_CSS = `/* the space the chart will take, before it is loaded */
.wait { display: grid; place-items: center; min-block-size: 15rem; }
${BASE_CSS}`

// ------------------------------------------------------------------ 3. between tabs
const TABS_TSX = `import { Button, Chip, Empty, Stack, TextInput } from 'march/ui'
import { defineChannels, of, channelDevtools, type TrafficEntry } from 'march/channel'
import { send } from 'march/icons'
${TRAFFIC_ON}

type Note = { text: string; tab: string }
const ch = defineChannels({
  // crossTab: also delivered to every other tab of this site (BroadcastChannel; the payload must be cloneable);
  // replay: the last 10 are kept, so a tab opened later catches up
  'tabs.note': of<Note>({ crossTab: true, replay: 10 }),
})
// this tab's short id, so a note shows where it came from
const TAB = Math.random().toString(36).slice(2, 6)

type Shown = Note & { from: string }

// Notes between tabs: the same channel in every open tab. The listener's second argument says where a message came
// from: 'local' (this tab) or 'tab' (another one).
export function TabNotes() {
  let $text = ''
  let $notes: Shown[] = []
  ch['tabs.note'].on((n, from) => { $notes = [{ ...n, from }, ...$notes].slice(0, 10) })
  const sendNote = () => { const text = $text.trim(); if (text) { ch['tabs.note'].emit({ text, tab: TAB }); $text = '' } }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap class="compose">
      <TextInput bind:value={$text} placeholder="Bir not yaz" aria-label="Not" onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') sendNote() }} />
      <Button size="sm" icon={send} on:click={sendNote}>Gönder</Button>
    </Stack>
    <p class="muted">Bu sekme: {TAB}</p>
    {() => $notes.length
      ? <ul class="list">{$notes.map((n) => <li>
          <Chip size="sm" m:color={n.tab === TAB ? 'neutral' : 'brand-blue'}>{n.tab === TAB ? 'bu sekme' : 'sekme ' + n.tab}</Chip> {n.text}
        </li>)}</ul>
      : <p class="muted">Henüz not yok. Bu sayfayı ikinci bir sekmede açıp oradaki önizlemeden yaz.</p>}
  </Stack>
}
${TRAFFIC}`
const TABS_CSS = `/* the text field takes the free width beside its button */
.compose > .m-field, .compose > .m-input { flex: 1 1 12rem; min-inline-size: 0; }
${BASE_CSS}`

// ------------------------------------------------------------------ 4. scope: two copies of one widget
const SCOPE_TSX = `import { Button, Card, Chip, Empty, Grid, Stack } from 'march/ui'
import { defineChannels, of, ChannelScope, useChannel, channelDevtools, type TrafficEntry } from 'march/channel'
import { plus } from 'march/icons'
${TRAFFIC_ON}

const ch = defineChannels({
  // scoped: each <ChannelScope> gets its own copy of this channel; sticky: the display reads the last count
  'counter.bump': of<number>({ scoped: true, sticky: true }),
})

// The button: useChannel() binds the channel to the scope around this component. Call it while the component is
// set up, not in the click handler (an event handler runs outside any scope).
function CounterButton() {
  const bump = useChannel(ch['counter.bump'])
  return <Button size="sm" variant="secondary" icon={plus} on:click={() => bump.emit((bump.last() ?? 0) + 1)}>Artır</Button>
}
// The display: the same scoped channel, so it hears only its own copy's button.
function CounterDisplay() {
  const n = useChannel(ch['counter.bump']).toSignal()
  return <strong class="count">{() => n() ?? 0}</strong>
}
// One copy of the widget: its button and its display share only the scoped channel. The label names the scope in
// the traffic log.
function Counter(props: { label: string }) {
  return <ChannelScope label={props.label}>
    <Card title={props.label}><Stack direction="row" gap={3} align="center"><CounterButton /><CounterDisplay /></Stack></Card>
  </ChannelScope>
}

export function TwoCopies() {
  return <Grid cols={2} gap={3}><Counter label="Kopya A" /><Counter label="Kopya B" /></Grid>
}
${TRAFFIC}`
const SCOPE_CSS = `.count { min-inline-size: 2ch; font-size: var(--m-text-xl); font-variant-numeric: tabular-nums; }
${BASE_CSS}`

export default function Messaging() {
  return <Section kicker="Temel" title="Haberleşme" lead="Birbirinden habersiz bileşenler türlü kanallarla konuşur: ad ve yük tek dosyada tanımlı, yanlışı derlenmez. Dinleyiciler bileşenle birlikte kalkar; geç gelen bileşen son durumu alır.">
    <CodePanel id="sepet" step={1} title="Sepet: üç habersiz parça" text={<p>Kanallar modülün başında <code>defineChannels</code> ile bir kez tanımlanır; gerçek bir uygulamada bu ayrı bir <code>channels.ts</code> dosyasıdır ve her parça yalnız onu içe aktarır. Ürün düğmesi yalnız <code>cart.added</code> gönderir; sepet, durumu tutan tek yerdir ve <code>cart.changed</code> yayar; üst çubuktaki rozet onu <code>toSignal()</code> ile dinler. Alttaki <code>Traffic</code> bileşeni <code>channelDevtools.watch</code> ile önizlemedeki her mesajı, yükünü ve kaç dinleyiciye ulaştığını gösterir.</p>}>
      <div class="cp-tall"><ExampleIde label="Sepet" files={[{ name: "Shop.tsx", code: CART_TSX }, { name: "shop.css", code: CART_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="gec-gelen" step={2} title="Geç gelen grafik ve süzülen liste" text={<p>Satış verisi grafik yokken gönderilir; kanal <code>sticky</code> olduğu için son mesaj saklanır. "Grafiği yükle"ye bas: <code>lazy()</code> ile gelen grafik 1,2 sn sonra çizilir ve son veriyi hemen alır. Bir çubuğa tıkla: <code>chart.select</code> gider, grafiği hiç tanımayan sipariş listesi süzülür.</p>}>
      <div class="cp-tall"><ExampleIde label="Geç gelen grafik" files={[{ name: "SalesBoard.tsx", code: CHART_TSX }, { name: "sales.css", code: CHART_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="sekmeler" step={3} title="Sekmeler arası" text={<p><code>crossTab</code> kanalı bu sitenin bütün açık sekmelerinde aynıdır (BroadcastChannel). Bu sayfayı ikinci bir sekmede aç: oradaki önizleme öbür sekmedir, birinden yazılan not ötekinde "diğer sekme" olarak görünür. <code>replay: 10</code> sayesinde sonradan açılan sekme son 10 notu alır; dinleyicinin ikinci argümanı mesajın nereden geldiğini söyler.</p>}>
      <div class="cp-tall"><ExampleIde label="Sekmeler arası" files={[{ name: "TabNotes.tsx", code: TABS_TSX }, { name: "notes.css", code: TABS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="kapsam" step={4} title="Kapsam: iki kopya" text={<p><code>scoped</code> kanal ve <code>ChannelScope</code>: aynı bileşenin iki kopyası birbirini duymaz. Düğme ve gösterge kanalı <code>useChannel</code> ile kurulum sırasında kendi kapsamına bağlar; trafik günlüğünde her mesajın hangi kapsamdan geldiği görünür.</p>}>
      <div class="cp-tall"><ExampleIde label="Kapsam" files={[{ name: "TwoCopies.tsx", code: SCOPE_TSX }, { name: "counter.css", code: SCOPE_CSS }]} /></div>
    </CodePanel>
  </Section>
}
