// /network: march/net (policies, priority, retry, middleware, Api classes, WebSocket, mock) and march/errors (AppError,
// rules, de-duplication, dev layer) on one page. Each section is an example in MarchIDE's "example" layout (the preview
// and the code that draws it, editable); every example sets up its own mock provider, so it runs without a server.
// The old topic pages (/network/monitor, /dedupe, /latest, /mock, /websocket, /errors) open this page at their section.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import "./network.css";

const MONITOR_TSX = `import { For, onCleanup } from 'march'
import { Badge, Button, Disclosure, Progress, Stack } from 'march/ui'
import { net, Api, api, cache, timing, normalizeErrors, type Ctx, type Step } from 'march/net'
import { mock, crud, reply } from 'march/net/mock'

type User = { id: string; name: string; email: string; role: string }
type Report = { rows: number }
type State = 'pending' | 'done' | 'error' | 'abort'
type Row = { id: number; method: string; url: string; category: string; policy: string; priority: string; state: State; from: string; status: number; ms: number; steps: Step[]; attempt: number; progress: number; note: string }

// The app's API: one class, one method per endpoint. category groups requests (pending counts, latest, invalidation);
// policy, priority, retry and cache are set per endpoint.
class ShopApi extends Api {
  base = '/api'
  category = 'users'
  users = this.get<User[]>('/users')
  cachedUsers = this.get<User[]>('/users', { cache: '10s', category: 'users-cached' })
  report = this.get<Report>('/report', { category: 'reports', priority: 'prefetch' })
  broken = this.get<Report>('/broken', { category: 'errors-demo' })
  save = this.post<User, Partial<User>>('/users', { category: 'profile' })
}
const shop = api(ShopApi)

// The mock answers in the browser: seeded users (stateful CRUD), a slow report and an endpoint that always fails
const people = crud<User>('/api/users', (f) => f.list(12, (i) => {
  const name = f.name()
  return { id: String(i + 1), name, email: f.email(name), role: f.pick(['admin', 'editor', 'viewer']) }
}), { seed: 7 })
const HANDLERS = {
  ...people,
  'GET /api/report': () => new Promise((done) => setTimeout(() => done({ rows: 1250 }), 1800)),
  'GET /api/broken': () => reply(500, { message: 'Veritabanı yanıt vermiyor' }),
}

const TONE = { pending: 'info', done: 'success', error: 'danger', abort: 'warn' } as const
const TEXT = { pending: 'sürüyor', done: 'tamam', error: 'hata', abort: 'iptal' } as const
const FROM: Record<string, string> = { mock: 'mock', network: 'ağ', cache: 'önbellek', replay: 'kayıt', run: 'parça' }
const pct = (v: number, total: number) => (total > 0 ? Math.min(100, Math.max(0, (v / total) * 100)) : 0)

export function Monitor() {
  let $log: Row[] = []
  const ctl = mock(net, HANDLERS, { delay: [250, 900], seed: 7 })
  // middleware runs around every request, in the order added; timing() records how long each step took
  const chain = [timing(), cache(), normalizeErrors()]
  net.use(...chain)

  // one row per request, updated by the net:* events (newest first, at most 30)
  const upsert = (ctx: Ctx, patch: Partial<Row>) => {
    const ms = Math.round(performance.now() - ctx.start)
    const url = ctx.req.url === 'run:' ? String(ctx.req.meta.load || 'lazy()') : ctx.req.url
    const fresh: Row = { id: ctx.id, method: ctx.req.method, url, category: ctx.req.category, policy: ctx.req.policy, priority: ctx.req.priority, state: 'pending', from: '', status: 0, ms: 0, steps: [], attempt: 0, progress: 0, note: '' }
    const old = $log.find((r) => r.id === ctx.id)
    const row: Row = { ...(old ?? fresh), steps: [...ctx.steps], attempt: ctx.attempt, ms, ...patch }
    $log = old ? $log.map((r) => (r.id === ctx.id ? row : r)) : [row, ...$log].slice(0, 30)
  }
  const offs = [
    net.on('net:start', ({ ctx }) => upsert(ctx, {})),
    net.on('net:progress', ({ ctx, loaded, total }) => upsert(ctx, { progress: total ? (loaded ?? 0) / total : 0 })),
    net.on('net:retry', ({ ctx, error }) => upsert(ctx, { note: 'yeniden deneme (' + (error?.status || error?.type) + ')' })),
    net.on('net:done', ({ ctx }) => upsert(ctx, { state: 'done', status: ctx.res?.status ?? 0, from: ctx.res?.from ?? '', progress: 1 })),
    net.on('net:error', ({ ctx, error }) => upsert(ctx, { state: 'error', status: error?.status ?? 0, note: error?.message ?? '' })),
    net.on('net:abort', ({ ctx }) => { if (ctx.steps.length) upsert(ctx, { state: 'abort', note: 'iptal' }) }),
  ]
  // leave net as it was: the listeners, the middleware and the real transport come back
  onCleanup(() => { for (const off of offs) off(); for (const m of chain) net.unuse(m); ctl.restore() })
  const quiet = () => undefined

  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" onClick={() => shop.users().catch(quiet)}>Kullanıcılar</Button>
      <Button onClick={() => shop.cachedUsers().catch(quiet)}>Önbellekli (10 sn)</Button>
      <Button onClick={() => shop.report().catch(quiet)}>Yavaş rapor</Button>
      <Button onClick={() => shop.broken().catch(quiet)}>Bozuk uç (500)</Button>
      <Button onClick={() => shop.save({ name: 'Deniz' }).catch(quiet)}>Kaydet (POST)</Button>
    </Stack>
    <Stack direction="row" gap={2} align="center" justify="space-between">
      <Badge tone="info" dot>{() => net.pending() + ' sürüyor'}</Badge>
      <Button size="sm" variant="ghost" onClick={() => { $log = [] }}>Temizle</Button>
    </Stack>
    <div class="log" aria-live="polite">
      {() => ($log.length ? null : <p class="empty">Henüz istek yok: yukarıdaki düğmelerden birine bas.</p>)}
      <For each={$log} key="id">{(r: () => Row) =>
        <Disclosure class={'req is-' + r().state} title={<span class="sum">
          <Badge tone={TONE[r().state]} dot>{TEXT[r().state]}</Badge>
          <code class="url">{r().method + ' ' + r().url}</code>
          <span class="ms">{r().ms + ' ms'}</span>
          <span class="meta">{[r().category, r().policy, r().priority, FROM[r().from] ?? r().from, r().status || '', r().attempt ? (r().attempt + 1) + '. deneme' : ''].filter(Boolean).join(' · ')}</span>
          <Progress class="bar" size="sm" decorative value={(r().state === 'pending' ? r().progress : 1) * 100} tone={r().state === 'error' ? 'danger' : r().state === 'abort' ? 'warn' : 'primary'} />
        </span>}>
          {/* the middleware steps on one time line: where each started and how long it took */}
          <div class="steps">
            {r().note ? <p class="note">{r().note}</p> : null}
            {r().steps.map((s) => <div class={s.ok ? 'step' : 'step failed'}>
              <span class="name">{s.name}</span>
              <span class="track"><span class="span" style={{ insetInlineStart: pct(s.start, r().ms) + '%', width: Math.max(1, pct(s.ms, r().ms)) + '%' }} /></span>
              <span class="ms">{Math.round(s.ms) + ' ms'}</span>
            </div>)}
          </div>
        </Disclosure>}
      </For>
    </div>
  </Stack>
}
`
const MONITOR_CSS = `.log { display: grid; gap: 2px; max-block-size: 24rem; overflow: auto; border: 1px solid var(--m-border-subtle); border-radius: var(--m-radius-2); }
.empty { margin: 0; padding: var(--m-space-4); color: var(--m-muted); }
.req { border-block-end: 1px solid var(--m-border-subtle); padding: .25rem .5rem; }
/* the summary line: state, method and url, time; the details under it; a progress bar at the bottom */
.sum { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: .25rem var(--m-space-2); inline-size: 100%; min-inline-size: 0; }
.url { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--m-text-sm); }
.is-abort .url { text-decoration: line-through; color: var(--m-muted); }
.ms { font-size: var(--m-text-sm); font-variant-numeric: tabular-nums; }
.meta { grid-column: 1 / -1; color: var(--m-muted); font-size: var(--m-text-xs); overflow-wrap: anywhere; }
.bar { grid-column: 1 / -1; }
.steps { display: grid; gap: .25rem; padding: .25rem 0 .5rem; }
.note { margin: 0; color: var(--m-muted); font-size: var(--m-text-xs); }
.step { display: grid; grid-template-columns: minmax(5rem, 8rem) minmax(0, 1fr) 4rem; align-items: center; gap: var(--m-space-2); font-size: var(--m-text-xs); }
.step .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--m-font-mono, monospace); }
.track { position: relative; display: block; block-size: .5rem; border-radius: 4px; background: var(--m-surface-2); }
.span { position: absolute; inset-block: 0; display: block; border-radius: 4px; background: var(--m-primary); opacity: .75; }
.step.failed .span { background: var(--m-danger); }
`

const DEDUPE_TSX = `import { onCleanup, untrack } from 'march'
import { Badge, Button, Card, Grid, Stack, Toggle } from 'march/ui'
import { net, Api, api, isAbort } from 'march/net'
import { mock, crud } from 'march/net/mock'

type User = { id: string; name: string; email: string }

class UsersApi extends Api {
  base = '/api'
  // a GET's default policy is dedupe: while a request with the same key is in flight, the next callers get its answer
  list = this.get<User[]>('/users', { category: 'dedupe' })
}
const users = api(UsersApi)
const people = crud<User>('/api/users', (f) => f.list(12, (i) => {
  const name = f.name()
  return { id: String(i + 1), name, email: f.email(name) }
}), { seed: 7 })

// Each card asks for the list by itself, as independent components do; one of them may give up on its own call
function Consumer(props: { n: number; cancel: boolean }) {
  let $text = 'yükleniyor…'
  const stop = new AbortController()
  users.list(undefined, { signal: stop.signal }).then(
    (list) => { $text = list.length + ' kullanıcı geldi' },
    (e: unknown) => { $text = isAbort(e) ? 'iptal etti; ötekiler yine de aldı' : 'hata' },
  )
  // aborting one caller leaves the shared request running for the others
  if (props.cancel) setTimeout(() => stop.abort(), 150)
  onCleanup(() => stop.abort())
  return <Card title={'Bileşen ' + props.n}>{$text}</Card>
}

export function Dedupe() {
  let $round = 1
  let $starts = 0
  let $cancelTwo = false
  const ctl = mock(net, people, { delay: [600, 900], seed: 7 })
  // count the requests that really start: three callers, one start
  const off = net.on('net:start', ({ ctx }) => { if (ctx.req.category === 'dedupe') $starts++ })
  onCleanup(() => { off(); ctl.restore() })
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="primary" onClick={() => { $starts = 0; $round++ }}>Üçünü yeniden oluştur</Button>
      <Badge tone="success">{() => '3 bileşen → ' + $starts + ' istek'}</Badge>
    </Stack>
    <Toggle bind:value={$cancelTwo} label="2. bileşen kendi isteğini iptal etsin" />
    {() => {
      $round
      const cancel = $cancelTwo
      // untrack: the cards are created once per round, not again when their own signals change
      return untrack(() => <Grid cols={3} min="8rem">
        <Consumer n={1} cancel={false} />
        <Consumer n={2} cancel={cancel} />
        <Consumer n={3} cancel={false} />
      </Grid>)
    }}
  </Stack>
}
`

const LATEST_TSX = `import { effect, onCleanup, untrack } from 'march'
import { Badge, Field, Slider, Stack, TextInput } from 'march/ui'
import { net, Api, api, isAbort } from 'march/net'
import { mock, crud } from 'march/net/mock'

type User = { id: string; name: string; email: string }
type Query = { q: string }

class UsersApi extends Api {
  base = '/api'
  // policy latest: a new request in the same category aborts the one still in flight
  search = this.get<User[], Query>('/users', { category: 'search', policy: 'latest' })
}
const users = api(UsersApi)
// crud() answers GET /api/users?q= with the rows whose text fields contain q
const people = crud<User>('/api/users', (f) => f.list(30, (i) => {
  const name = f.name()
  return { id: String(i + 1), name, email: f.email(name) }
}), { seed: 7 })

export function LatestSearch() {
  let $q = ''
  let $delay = 600
  let $sent = 0
  let $aborted = 0
  let $done = 0
  let $results: User[] = []
  const ctl = mock(net, people, { seed: 7 })
  onCleanup(() => ctl.restore())
  // a slower network: more keystrokes land while the previous search is still on its way
  effect(() => ctl.set({ delay: [$delay * 0.7, $delay * 1.3] }))
  // every keystroke sends a search; only the answer to the last one arrives
  effect(() => {
    const q = $q
    untrack(() => {
      $sent++
      users.search({ q }).then(
        (list) => { $done++; $results = list.slice(0, 6) },
        (e: unknown) => { if (isAbort(e)) $aborted++ },
      )
    })
  })
  return <Stack gap={3}>
    <TextInput bind:value={$q} placeholder="Bir isim yaz (her tuş yeni istek)" aria-label="Kullanıcı ara" />
    <Field label={'Gecikme: ' + $delay + ' ms'}><Slider bind:value={$delay} min={0} max={2000} step={50} /></Field>
    <Stack direction="row" gap={2} wrap>
      <Badge>{() => 'gönderilen ' + $sent}</Badge>
      <Badge tone="warn">{() => 'iptal ' + $aborted}</Badge>
      <Badge tone="success">{() => 'tamamlanan ' + $done}</Badge>
    </Stack>
    <ul class="results">{() => $results.map((u) => <li><strong>{u.name}</strong> <span class="mail">{u.email}</span></li>)}</ul>
  </Stack>
}
`
const LATEST_CSS = `.results { display: grid; gap: .375rem; min-block-size: 9rem; margin: 0; padding: 0; list-style: none; }
.results li { overflow-wrap: anywhere; }
.mail { color: var(--m-muted); font-size: var(--m-text-sm); }
`

const MOCK_TSX = `import { effect, onCleanup } from 'march'
import { Badge, Button, Field, Segmented, Slider, Stack, Toggle } from 'march/ui'
import { net, Api, api, cache } from 'march/net'
import { mock, crud, reply, type MockController, type MockRequest } from 'march/net/mock'
import { errors } from 'march/errors'

type User = { id: string; name: string; email: string; role: string }

// The real file: demo-api/users.json beside the preview page. The mock answers the same path, so one Api works with both
const REAL = new URL('../demo-api/users.json', location.href).pathname

class UsersApi extends Api {
  list = this.get<User[]>(REAL, { category: 'users' })
  // fresh for 10 seconds: a second call inside that time comes from the cache() middleware
  cached = this.get<User[]>(REAL, { category: 'users-cached', cache: '10s' })
  save = this.post<User, Partial<User>>(REAL, { category: 'profile' })
}
const users = api(UsersApi)

// seeded data: the same twelve people on every run; the list is stateful, a POST adds to it
const people = crud<User>('/people', (f) => f.list(12, (i) => {
  const name = f.name()
  return { id: String(i + 1), name, email: f.email(name), role: f.pick(['admin', 'editor', 'viewer']) }
}), { seed: 7 })
const HANDLERS = {
  ['GET ' + REAL]: () => people.rows(),
  ['POST ' + REAL]: (r: MockRequest) => {
    const row = { id: String(people.rows().length + 1), name: String(r.body?.name ?? ''), email: 'yeni@ornek.com', role: 'viewer' }
    people.rows().push(row)
    return reply(201, row)
  },
}

export function MockNetwork() {
  let $mode = 'mock'
  let $delay = 450
  let $rate = 0
  let $offline = false
  let $retries = 0
  let $busy = false
  let $result = ''
  const mw = cache()
  net.use(mw)
  // mock or real: the mock replaces the http transport, restore() puts the real one back
  let ctl: MockController | null = null
  effect(() => {
    if ($mode === 'mock') {
      ctl ??= mock(net, HANDLERS, { seed: 7 })
      // delay = a slow network; errorRate = this share of requests fails with 503
      ctl.set({ delay: [$delay * 0.7, $delay * 1.3], errorRate: $rate / 100 })
    } else if (ctl) { ctl.restore(); ctl = null }
  })
  // offline: requests wait in the offline queue and go when the connection is back
  effect(() => net.setOnline(!$offline))
  // GET retries a 503 twice (it is idempotent); a POST is never retried
  const off = net.on('net:retry', () => { $retries++ })
  onCleanup(() => { off(); ctl?.restore(); net.unuse(mw); net.setOnline(true) })

  const run = (label: string, call: () => Promise<unknown>) => {
    $busy = true
    const t0 = performance.now()
    call().then(
      (v) => { $result = label + ': ' + (Array.isArray(v) ? v.length + ' kullanıcı' : 'kaydedildi') + ', ' + Math.round(performance.now() - t0) + ' ms' },
      (e: unknown) => { $result = label + ': ' + errors.message(e as never) },
    ).finally(() => { $busy = false })
  }
  return <Stack gap={3}>
    <Segmented bind:value={$mode} aria-label="Kaynak" options={[{ value: 'mock', label: 'Mock (tarayıcıda)' }, { value: 'real', label: 'Gerçek (sunucudaki dosya)' }]} />
    {() => $mode === 'mock' ? <Stack gap={2}>
      <Field label={'Gecikme (yavaş ağ): ' + $delay + ' ms'}><Slider bind:value={$delay} min={0} max={3000} step={50} /></Field>
      <Field label={'Hata oranı: %' + $rate}><Slider bind:value={$rate} min={0} max={100} step={5} /></Field>
    </Stack> : <p class="hint">Gerçek modda istek sunucudaki demo-api/users.json dosyasına gider; gecikme ve hata oranı yalnız mock'ta var, POST burada hata verir.</p>}
    <Toggle bind:value={$offline} label="Çevrimdışı (istekler kuyrukta bekler)" />
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" loading={() => $busy} onClick={() => run('Liste', () => users.list())}>Kullanıcıları getir</Button>
      <Button onClick={() => run('Önbellekli', () => users.cached())}>Önbellekli getir (10 sn)</Button>
      <Button onClick={() => run('Kaydet', () => users.save({ name: 'Deniz' }))}>Kaydet (POST)</Button>
    </Stack>
    <Stack direction="row" gap={2} wrap>
      <Badge tone={() => (net.offlineQueue() ? 'warn' : 'neutral')}>{() => 'çevrimdışı kuyruk: ' + net.offlineQueue()}</Badge>
      <Badge tone="info">{() => 'yeniden deneme: ' + $retries}</Badge>
    </Stack>
    <p class="result" aria-live="polite">{() => $result || 'Bir istek gönder: süre ve sonuç burada görünür.'}</p>
  </Stack>
}
`
const MOCK_CSS = `.hint, .result { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
.result { font-variant-numeric: tabular-nums; }
`

const SOCKET_TSX = `import { effect, onCleanup } from 'march'
import { Badge, Button, Stack, Toggle } from 'march/ui'
import { ManagedSocket, type SocketLike } from 'march/net'
import { mockSocketServer } from 'march/net/mock'

type Notice = { id: number; text: string; at: string }
type Pushed = { topic: string; data: Notice }
type Outgoing = { type: string }
type Answer = { answer: string }
type Line = { id: number; topic: string; text: string; at: string }

const NOTES = ['Yeni yorum: bütçe taslağı', 'Yeni sipariş: #1042', 'Bir panoya eklendin', 'Yedekleme tamamlandı', 'Rapor güncellendi', '3 yeni üye katıldı']
const STATE_TEXT = { idle: 'bekliyor', connecting: 'bağlanıyor', open: 'bağlı', reconnecting: 'yeniden bağlanıyor', closed: 'kapalı' } as const
const STATE_TONE = { idle: 'neutral', connecting: 'info', open: 'success', reconnecting: 'warn', closed: 'danger' } as const

export function Notifications() {
  let $items: Line[] = []
  let $reply = ''
  let $pings = 0
  let $notices = true
  let $orders = false

  // a WebSocket server in memory: a connection opens 150 ms after it is asked for, as over a network
  const server = mockSocketServer(() => 150)
  server.ws('/live', (client) => client.send({ type: 'hello' }),
    // onMessage: what it returns is the reply to a request (matched by its correlation id)
    (msg: Outgoing) => (msg.type === 'ask' ? { answer: 'Sunucu saati ' + new Date().toLocaleTimeString('tr') } : undefined))
  // the server publishes to topics; only the clients subscribed to a topic get it
  let seq = 0
  const timer = setInterval(() => {
    seq++
    const topic = seq % 3 === 0 ? 'orders' : 'notices'
    server.publish('/live', topic, { id: seq, text: NOTES[seq % NOTES.length], at: new Date().toLocaleTimeString('tr') })
  }, 1500)

  // the factory makes the socket; this one wraps the mock's to count the heartbeat pings it sends
  const factory = (url: string): SocketLike => {
    const s = server.factory(url)
    const send = s.send.bind(s)
    s.send = (data: string) => { if (JSON.parse(data).type === 'ping') $pings++; send(data) }
    return s
  }
  // a managed connection: reconnects with jittered backoff, pings every 3 s, queues messages while it is down
  const sock = new ManagedSocket<Pushed, Outgoing>('ws:/live', { factory, reconnect: { min: 600, max: 5000 }, heartbeat: { interval: 3000 } })
  onCleanup(() => { clearInterval(timer); sock.close() })

  const show = (m: Pushed) => { $items = [{ ...m.data, topic: m.topic }, ...$items].slice(0, 6) }
  // a subscription lives while its switch is on; after a reconnect the socket subscribes again by itself
  effect(() => { if ($notices) onCleanup(sock.subscribe('notices', show)) })
  effect(() => { if ($orders) onCleanup(sock.subscribe('orders', show)) })

  const ask = () => {
    $reply = 'soruluyor…'
    sock.request<Answer>({ type: 'ask' }, { timeout: 5000 }).then((r) => { $reply = r.answer }, () => { $reply = 'yanıt gelmedi' })
  }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Badge tone={() => STATE_TONE[sock.state()]} dot>{() => STATE_TEXT[sock.state()]}</Badge>
      {() => (sock.attempts() ? <Badge tone="warn">{sock.attempts() + '. deneme'}</Badge> : null)}
      {() => (sock.queued() ? <Badge>{'kuyrukta ' + sock.queued()}</Badge> : null)}
      <Badge tone="info">{() => 'ping ' + $pings}</Badge>
    </Stack>
    <Stack direction="row" gap={3} wrap>
      <Toggle bind:value={$notices} label="notices konusu" />
      <Toggle bind:value={$orders} label="orders konusu" />
    </Stack>
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" onClick={() => server.drop('/live')}>Bağlantıyı kopar</Button>
      <Button variant="secondary" onClick={ask}>Sunucuya sor (istek-yanıt)</Button>
      <Button variant="ghost" onClick={() => sock.send({ type: 'note' })}>Mesaj gönder</Button>
    </Stack>
    {() => ($reply ? <p class="reply">{$reply}</p> : null)}
    <ul class="notes">{() => $items.length
      ? $items.map((n) => <li><span class="at">{n.at}</span> <span class="topic">{n.topic}</span> {n.text}</li>)
      : <li class="at">Bildirimler 1,5 sn'de bir gelir…</li>}</ul>
  </Stack>
}
`
const SOCKET_CSS = `.reply { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
.notes { display: grid; gap: .375rem; min-block-size: 9rem; margin: 0; padding: 0; list-style: none; }
.notes li { overflow-wrap: anywhere; animation: rise .3s var(--m-ease-out); }
.at { color: var(--m-muted); font-variant-numeric: tabular-nums; font-size: var(--m-text-sm); }
.topic { padding: 0 6px; border-radius: 999px; background: var(--m-surface-2); font-size: var(--m-text-xs); }
@keyframes rise { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .notes li { animation: none; } }
`

const ERRORS_TSX = `import { effect, onCleanup, Try } from 'march'
import { Button, Stack, TextInput, Toggle } from 'march/ui'
import { Table } from 'march/table'
import { net, Api, api, normalizeErrors } from 'march/net'
import { mock, reply, type MockRequest } from 'march/net/mock'
import { errors, ErrorPage, ErrorInline } from 'march/errors'

type User = { id: string; name: string }
type Profile = { name: string }

class AccountApi extends Api {
  base = '/api'
  me = this.get<User>('/me', { category: 'session', retry: 0 })
  crash = this.post<void>('/crash', { category: 'errors-demo' })
  saveProfile = this.post<User, Profile>('/profile', { category: 'profile' })
}
const account = api(AccountApi)
const HANDLERS = {
  'GET /api/me': () => reply(401, { message: 'Oturum süresi doldu', code: 'SESSION_EXPIRED' }),
  'POST /api/crash': () => reply(500, { message: 'Veritabanı yanıt vermiyor' }),
  'POST /api/profile': (r: MockRequest) => (r.body?.name ? { id: '1', name: r.body.name } : reply(422, { message: 'Ad boş olamaz', fields: { name: 'Zorunlu alan' } })),
}

const SHOWN: Record<string, string> = { toast: 'bildirim', inline: 'satır içi', page: 'tam sayfa', silent: 'sessiz', custom: 'özel' }
const COLUMNS = [
  { key: 'kind', label: 'tür / kod' },
  { key: 'source', label: 'kaynak' },
  { key: 'count', label: 'sayı', type: 'number' as const },
  { key: 'shown', label: 'gösterim' },
]

function Exploding(): never { throw new Error('Bileşen çizilirken patladı') }

export function ErrorRules() {
  let $dev = false
  let $boom = false
  let $name = ''
  let $reporting = false
  let $reported = 0
  // one collector: window errors, unhandled promises, boundaries, net and WebSocket failures all arrive here
  errors.install({ window: true })
  const ctl = mock(net, HANDLERS, { delay: 200 })
  // normalizeErrors turns every failed response into an AppError (type, code, status, fields)
  const mw = normalizeErrors()
  net.use(mw)
  // the app's rules come before the built-in ones: a lost session takes the whole page
  const removeRule = errors.rule({ type: 'auth' }, 'page')
  // the developer layer: every captured error with its stack, source and count
  effect(() => errors.dev($dev))
  // report() is off by default (errors go nowhere); here it only counts what a logger would receive
  effect(() => errors.report($reporting ? () => { $reported++ } : null))
  onCleanup(() => { removeRule(); errors.dev(false); errors.report(null); errors.clear(); net.unuse(mw); ctl.restore() })

  const quiet = () => undefined
  const save = () => {
    errors.clear({ target: 'profile' })
    // meta.target: a validation error (422) for this request shows in <ErrorInline target="profile" />
    account.saveProfile({ name: $name }, { meta: { target: 'profile' } }).then(() => { $name = '' }, quiet)
  }
  // the table gets plain rows: a repeated error only raises its count
  const rows = () => errors.list().slice(0, 8).map((c) => ({ id: c.id, kind: c.error.type + '/' + c.error.code, source: c.error.source, count: c.count, shown: SHOWN[c.shown] ?? c.shown }))

  return <Stack gap={3}>
    <ErrorPage><p class="hint">Kural: auth → tam sayfa · doğrulama (hedefli) → satır içi · sunucu → bildirim · iptal → sessiz.</p></ErrorPage>
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" onClick={() => account.me().catch(quiet)}>Oturum düştü (401)</Button>
      <Button variant="secondary" onClick={() => account.crash().catch(quiet)}>Sunucu hatası (500)</Button>
      <Button variant="secondary" onClick={() => { for (let i = 0; i < 3; i++) errors.capture(new Error('Aynı hata üç kez'), { source: 'manual' }) }}>Aynı hata ×3</Button>
      <Button variant="secondary" onClick={() => { $boom = true }}>Bileşen çöksün</Button>
      <Button variant="secondary" onClick={() => { void Promise.reject(new Error('Yakalanmamış söz')) }}>Yakalanmamış söz</Button>
    </Stack>
    <form on:submit|prevent={save}>
      <Stack direction="row" gap={2} wrap>
        <TextInput bind:value={$name} placeholder="Ad (boş gönder: 422)" aria-label="Ad" />
        <Button type="submit">Profili kaydet</Button>
      </Stack>
    </form>
    <ErrorInline target="profile" />
    {/* a boundary: the crash stays inside it, the rest of the page keeps working */}
    {() => ($boom ? <Try log={false} fallback={(_e: unknown, reset: () => void) => <Stack direction="row" gap={2} align="center">
      <span class="caught" role="alert">Sınır yakaladı.</span>
      <Button size="sm" variant="ghost" onClick={() => { $boom = false; reset() }}>Sıfırla</Button>
    </Stack>}><Exploding /></Try> : null)}
    <Stack direction="row" gap={3} wrap>
      <Toggle bind:value={$dev} label="Geliştirici katmanı" />
      <Toggle bind:value={$reporting} label={'report() kancası (' + $reported + ' gönderildi)'} />
    </Stack>
    <Table rows={rows} columns={COLUMNS} rowKey="id" layout="table" paging={false} search={false} toolbar={false} caption="Toplanan hatalar" empty="Henüz hata yok." />
  </Stack>
}
`
const ERRORS_CSS = `.hint { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
.caught { color: var(--m-danger-text, var(--m-danger)); }
`

/** The old topic pages and the sections they open at. */
const OLD: Record<string, string> = { "monitor": "izleyici", "dedupe": "dedupe", "latest": "latest", "mock": "mock", "websocket": "websocket", "errors": "hatalar" }

export const title = "Ağ ve hatalar"

export default function Network(props: { params?: { rest?: string } }) {
  const at = OLD[(props.params?.rest ?? "").split("/")[0] ?? ""]
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  return <div class="sc-page">
    <header class="nw-hero">
      <span class="nw-kicker">Altyapı</span>
      <h1 class="nw-title">Ağ ve hatalar</h1>
      <p class="nw-lead">Bütün istekler tek merkezden geçer: kategori, anahtar ve politika (<code>latest</code>, <code>dedupe</code>, <code>queue</code>, <code>parallel</code>), öncelik, yeniden deneme, çevrimdışı kuyruk ve middleware zinciri. Hatalar tek toplayıcıda <code>AppError</code> olur, kurallara göre gösterilir. Her örnek kendi mock sağlayıcısını kurar, sunucu gerekmez; kodu değiştir, önizleme hemen değişir.</p>
    </header>

    <CodePanel id="izleyici" step={1} title="Canlı istek izleyici" text={<>
      <p>Her istek <code>net:start</code>, <code>net:progress</code>, <code>net:done</code>, <code>net:error</code> gibi olaylar yayar; izleyici bunlardan satır kurar: kategori, politika, öncelik, yanıtın nereden geldiği (mock, ağ, önbellek) ve süre. <code>{"net.use(timing(), cache(), normalizeErrors())"}</code> her isteğin çevresine middleware dizer; bir satıra tıkla, her adımın ne zaman başlayıp ne kadar sürdüğünü gör.</p>
      <p>Önbellekli düğmeye iki kez bas: ikincisi önbellekten, neredeyse sıfır sürede gelir. Bozuk uç 500 döner ve iki kez yeniden denenir (satırda deneme sayısı görünür). Yavaş rapor <code>prefetch</code> önceliğiyle gider ve iki saniyeye yakın "sürüyor" kalır; o sırada başka düğmelere bas, istekler yan yana ilerler.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="Canlı istek izleyici" files={[{ name: "Monitor.tsx", code: MONITOR_TSX }, { name: "monitor.css", code: MONITOR_CSS }]} /></div>
    </CodePanel>

    <CodePanel id="dedupe" step={2} title="dedupe: üç bileşen, tek istek" text={<>
      <p>GET isteklerinin varsayılan politikası <code>dedupe</code>: aynı anahtarlı bir istek uçuştayken gelen çağrılar yeni istek açmaz, aynı yanıtı paylaşır. Üç kart listeyi ayrı ayrı ister, rozet ağa yalnız bir isteğin çıktığını sayar.</p>
      <p>"2. bileşen kendi isteğini iptal etsin"i aç ve kartları yeniden oluştur: ikinci kart <code>AbortController</code> ile vazgeçer, paylaşılan istek sürer, öteki iki kart yanıtını yine alır.</p>
    </>}>
      <ExampleIde label="dedupe" files={[{ name: "Dedupe.tsx", code: DEDUPE_TSX }]} />
    </CodePanel>

    <CodePanel id="latest" step={3} title="latest: eski aramayı iptal et" text={<>
      <p><code>policy: "latest"</code> ile aynı kategoride yeni bir istek, hâlâ yolda olan eskisini iptal eder; ekrana yalnız son yazılanın sonucu gelir, eski bir yanıt yenisinin üstüne yazamaz.</p>
      <p>Arama kutusuna hızlıca bir isim yaz: her tuş bir istek gönderir, sayaçlar gönderilen, iptal edilen ve tamamlanan istekleri gösterir. Gecikmeyi artır, iptaller çoğalır.</p>
    </>}>
      <ExampleIde label="latest" files={[{ name: "LatestSearch.tsx", code: LATEST_TSX }, { name: "search.css", code: LATEST_CSS }]} />
    </CodePanel>

    <CodePanel id="mock" step={4} title="Mock ve gerçek, yavaş ağ, hata oranı" text={<>
      <p><code>mock(net, handlers)</code> isteklere tarayıcıda yanıt verir: tohumlu veri (her çalıştırmada aynı kişiler), durumlu CRUD, gecikme ve hata oranı. <code>restore()</code> gerçek taşıyıcıyı geri koyar; aynı Api sınıfı iki modda da değişmeden çalışır.</p>
      <p>Hata oranını %50 yap ve kullanıcıları getir: 503 alan GET iki kez yeniden denenir, sayaç artar; POST hiç denenmez. Çevrimdışını aç ve bir istek gönder: kuyrukta bekler, bağlantıyı açınca gider. Önbellekli düğme 10 saniye içinde ağa gitmez.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="Mock ve gerçek" files={[{ name: "MockNetwork.tsx", code: MOCK_TSX }, { name: "mock.css", code: MOCK_CSS }]} /></div>
    </CodePanel>

    <CodePanel id="websocket" step={5} title="WebSocket bildirim akışı" text={<>
      <p><code>ManagedSocket</code> yönetilen bir bağlantıdır: kopunca jitter'lı artan aralıklarla yeniden bağlanır, belirli aralıkla ping gönderir (heartbeat), bağlı değilken mesajları kuyrukta tutar, <code>request()</code> ile korelasyonlu istek-yanıt yapar. Sunucu burada <code>mockSocketServer</code>: bellekte çalışır.</p>
      <p>"Bağlantıyı kopar"a bas: durum yeniden bağlanıyora döner, deneme sayısı görünür, bağlanınca açık konuların aboneliği kendiliğinden yenilenir ve bildirimler kaldığı yerden akar. orders konusunu aç, siparişler de gelsin; koptuğu anda "Mesaj gönder"e basarsan mesaj kuyrukta bekler.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="WebSocket" files={[{ name: "Notifications.tsx", code: SOCKET_TSX }, { name: "notifications.css", code: SOCKET_CSS }]} /></div>
    </CodePanel>

    <CodePanel id="hatalar" step={6} title="Hata kuralları" text={<>
      <p>window hataları, yakalanmamış sözler, <code>&lt;Try&gt;</code> sınırları, net ve WebSocket hataları tek toplayıcıya gelir ve <code>AppError</code> olur. <code>errors.rule()</code> bir hatanın nasıl gösterileceğini seçer: tam sayfa (<code>&lt;ErrorPage&gt;</code>), satır içi (<code>&lt;ErrorInline&gt;</code>), bildirim ya da sessiz. Aynı hata kısa sürede tekrar gelirse yeniden gösterilmez, sayısı artar.</p>
      <p>Düğmeleri sırayla dene: 401 tam sayfa hatası açar, 500 bildirim çıkarır, "Aynı hata ×3" tabloda tek satırda ×3 olur, boş ad 422 ile formun altında görünür. <code>report()</code> kancası varsayılan olarak kapalıdır; açınca her yeni hatanın bir kayıt servisine gideceği yeri sayar.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="Hata kuralları" files={[{ name: "ErrorRules.tsx", code: ERRORS_TSX }, { name: "errors.css", code: ERRORS_CSS }]} /></div>
    </CodePanel>
  </div>
}
