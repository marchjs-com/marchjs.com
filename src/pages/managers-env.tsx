// Environment managers: Idle, Sync (offline queue), Device, Permission, Location, Notification, Window, Scroll, Session
// and Presence, each in MarchIDE's example layout (the preview and the code that draws it). Every example also exports
// Events, a feed of the `managers` channel: the preview frame has managers of its own, so the feed sits in the same
// module as the manager it shows.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde, type ExampleFile } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/managers-env.ts";

// ------------------------------------------------------------------ the managers channel (in every example)
const CHANNEL_IMPORT = `import { onManager, managerChannel, type ManagerMessage } from 'march/managers/channels'`
const EVENTS = `
// The managers channel: every manager publishes its events (topic '<manager>:<event>'). This component listens
// without knowing any manager; its listener goes away with it.
export function Events() {
  let $log: ManagerMessage[] = managerChannel.history().slice(-12).reverse()
  let $paused = false
  onManager('*', (m) => { if (!$paused) $log = [m, ...$log].slice(0, 12) })
  return <Stack gap={2}>
    <Stack direction="row" gap={2} align="center" wrap>
      <strong>Olay akışı: managers kanalı</strong>
      <Toggle bind:value={$paused} label="Akışı duraklat" />
      <Button variant="ghost" size="sm" on:click={() => { $log = [] }}>Temizle</Button>
    </Stack>
    <ol class="feed" aria-live="polite">{() => $log.length ? $log.map((m) => <li>
      <code>{m.topic}</code>
      <span class="muted">{new Date(m.at).toLocaleTimeString('tr')}</span>
      {m.detail !== undefined ? <span class="detail">{JSON.stringify(m.detail)}</span> : null}
    </li>) : <li class="muted">Henüz olay yok.</li>}</ol>
  </Stack>
}
`
const EVENTS_CSS = `.muted { color: var(--m-muted); }
/* the event feed */
.feed { display: grid; gap: var(--m-space-1); margin: 0; padding: 0; list-style: none; min-block-size: 8rem; font-size: var(--m-text-sm); }
.feed li { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--m-space-2); min-inline-size: 0; }
.detail { min-inline-size: 0; overflow-wrap: anywhere; color: var(--m-muted); font-family: var(--m-font-mono, monospace); font-size: var(--m-text-xs); }
`
const LOG_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); min-block-size: 6rem; }
`
const QUEUE_CSS = `.queue { display: grid; gap: var(--m-space-2); margin: 0; padding: 0; list-style: none; }
.qrow { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--m-space-2); padding: var(--m-space-2) var(--m-space-3);
  border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-bg-subtle); min-inline-size: 0; overflow-wrap: anywhere; }
`

// ------------------------------------------------------------------ Idle
const IDLE_TSX = `import { onCleanup, signal } from 'march'
import { Badge, Button, Field, Progress, Slider, Stack, Toggle } from 'march/ui'
import { idle, configureIdle } from 'march/managers/idle'
${CHANNEL_IMPORT}

const time = (ms: number | null) => (ms ? new Date(ms).toLocaleTimeString('tr') : '—')
const secs = (ms: number) => Math.ceil(ms / 1000) + ' sn'

export function IdleDemo() {
  let $timeout = 10
  configureIdle({ timeout: $timeout * 1000 })
  const set = (v: number) => { $timeout = v; configureIdle({ timeout: v * 1000 }) }
  // back to the default when the example goes away
  onCleanup(() => configureIdle({ timeout: 60_000 }))
  // a wall clock for the countdown
  const now = signal(Date.now())
  const tick = setInterval(() => now.set(Date.now()), 250)
  onCleanup(() => clearInterval(tick))
  const left = () => (idle().idle() || idle().paused() ? 0 : Math.max(0, $timeout * 1000 - (now() - idle().lastActive())))
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      {() => idle().idle() ? <Badge tone="warn" dot>Boşta</Badge> : <Badge tone="success" dot>Etkin</Badge>}
      <span class="muted">son etkinlik {() => time(idle().lastActive())}</span>
    </Stack>
    <Progress value={() => (left() / ($timeout * 1000)) * 100} label={() => 'Boşta sayılmaya ' + secs(left())} showValue={false} />
    <Field label={() => 'Süre: ' + $timeout + ' sn'}><Slider value={$timeout} onChange={set} min={3} max={60} step={1} /></Field>
    <Toggle value={idle().paused()} onChange={(v: boolean) => (v ? idle().pause() : idle().resume())} label="Duraklat (ör. video oynarken)" />
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Device
const DEVICE_TSX = `import { onCleanup, untrack } from 'march'
import { Badge, Button, Card, Field, KeyValue, Slider, Stack, Toggle } from 'march/ui'
import { device, configureDevice, type DeviceFeature } from 'march/managers/device'
${CHANNEL_IMPORT}

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>
// one row of the signal list: the call as its label, its live value
const sig = (name: string, value: () => unknown) => ({ label: <code>{name}</code>, value })
const FEATURE_LABEL: Partial<Record<DeviceFeature, string>> = { serviceWorker: 'Service Worker', webgl2: 'WebGL 2', webgpu: 'WebGPU', share: 'Paylaş', clipboard: 'Pano', vibrate: 'Titreşim',
  notifications: 'Bildirim', geolocation: 'Konum', bluetooth: 'Bluetooth', usb: 'USB', nfc: 'NFC', wakeLock: 'Ekranı açık tut', webAuthn: 'Passkey', paymentRequest: 'Ödeme isteği',
  speechSynthesis: 'Konuşma', mediaDevices: 'Kamera/mikrofon', offscreenCanvas: 'OffscreenCanvas', viewTransitions: 'View Transitions', indexedDB: 'IndexedDB', battery: 'Pil' }

export function DeviceDemo() {
  const d = () => device()
  let $storage = ''
  let $lowMem = 2
  let $lowCores = 2
  // read once: configureDevice() re-creates the manager, so a region that reads d() redraws on every slider step
  // (the slider would be rebuilt mid-drag); memory and cores never change while the page is open
  const hasMem = untrack(() => d().memory() !== null), hasCores = untrack(() => d().cores() !== null)
  onCleanup(() => configureDevice({ lowMemory: 2, lowCores: 2 }))
  const measure = async () => {
    const s = await device().storage()
    $storage = s ? (s.usage / 1e6).toFixed(1) + ' MB / ' + (s.quota / 1e9).toFixed(1) + ' GB' + (s.persisted ? ' · kalıcı' : '') : 'bu tarayıcıda yok'
  }
  const network = () => {
    const n = d().network()
    return n.type + ' · ' + n.effectiveType + (n.downlink !== null ? ' · ' + n.downlink + ' Mbit/s' : '') + (n.rtt !== null ? ' · ' + n.rtt + ' ms' : '')
  }
  const battery = () => {
    const b = d().battery()
    return b ? '%' + Math.round(b.level * 100) + (b.charging ? ' · şarj oluyor' : '') : d().supports('battery') ? 'okunuyor…' : 'bu tarayıcıda yok'
  }
  return <Stack gap={3}>
    <KeyValue columns={2} items={[
      sig('memory()', () => (d().memory() === null ? 'bilinmiyor' : d().memory() + ' GB')),
      sig('cores()', () => d().cores() ?? 'bilinmiyor'),
      sig('touchPoints()', () => d().touchPoints()),
      sig('pixelRatio()', () => d().pixelRatio()),
      sig('mobile() / platform()', () => (d().mobile() ? 'mobil' : 'masaüstü') + ' · ' + d().platform()),
      sig('network()', network),
      sig('slowNetwork()', () => yes(d().slowNetwork())),
      sig('lowEnd()', () => yes(d().lowEnd())),
      sig('battery()', battery),
    ]} />
    <Stack direction="row" gap={2} wrap>{(Object.keys(FEATURE_LABEL) as DeviceFeature[]).map((f) => <Badge tone={d().supports(f) ? 'success' : 'neutral'} dot>{FEATURE_LABEL[f]}</Badge>)}</Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="secondary" on:click={measure}>Depolamayı ölç</Button>{() => ($storage ? <span>{$storage}</span> : null)}
      {d().supports('vibrate') ? <Button variant="ghost" on:click={() => d().vibrate([60, 40, 60])}>Titret</Button> : null}
    </Stack>
    {hasMem || hasCores ? <Card title="Seçenekler" subtitle="lowEnd() eşikleri">
      {hasMem ? <Field label={() => 'Bellek ≤ ' + $lowMem + ' GB'}><Slider value={$lowMem} onChange={(v: number) => { $lowMem = v; configureDevice({ lowMemory: v }) }} min={0.5} max={16} step={0.5} /></Field> : null}
      {hasCores ? <Field label={() => 'Çekirdek ≤ ' + $lowCores}><Slider value={$lowCores} onChange={(v: number) => { $lowCores = v; configureDevice({ lowCores: v }) }} min={1} max={32} step={1} /></Field> : null}
      <p class="muted">lowEnd() şimdi: {() => (device().lowEnd() ? 'düşük donanım — efektleri azalt' : 'yeterli')}</p>
    </Card> : null}
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Window
const WINDOW_TSX = `import { Badge, Button, KeyValue, Stack, TextInput, Toggle } from 'march/ui'
import { appWindow } from 'march/managers/window'
${CHANNEL_IMPORT}

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>
const sig = (name: string, value: () => unknown) => ({ label: <code>{name}</code>, value })

export function WindowDemo() {
  const w = appWindow()
  let $text = 'Merhaba diğer sekme'
  let $inbox: string[] = []
  // a message from another tab: its data and the sending tab's id
  w.on('demo.note', (data, from) => { $inbox = [new Date().toLocaleTimeString('tr') + ' · ' + from + ': ' + String(data), ...$inbox].slice(0, 5) })
  return <Stack gap={3}>
    <KeyValue columns={2} items={[
      sig('id', () => w.id),
      sig('visible() / focused()', () => <>{yes(w.visible())} {yes(w.focused())}</>),
      sig('count()', () => <strong>{w.count()}</strong>),
      sig('leader()', () => yes(w.leader())),
    ]} />
    <ul class="log">{() => w.tabs().map((t) => <li>{t.self ? <strong>{t.id} (bu sekme)</strong> : t.id} · {t.visible ? 'görünür' : 'gizli'}{t.focused ? ' · odakta' : ''}</li>)}</ul>
    <Stack direction="row" gap={2} align="center" wrap>
      <TextInput bind:value={$text} aria-label="Mesaj" />
      <Button variant="primary" disabled={() => w.count() < 2} on:click={() => w.broadcast('demo.note', $text)}>Diğer sekmelere gönder</Button>
    </Stack>
    <ul class="log">{() => ($inbox.length ? $inbox.map((m) => <li>{m}</li>) : <li>Başka sekmeden mesaj yok.</li>)}</ul>
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Scroll
const SCROLL_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Field, KeyValue, Progress, Slider, Stack, Toggle } from 'march/ui'
import { scroll, configureScroll } from 'march/managers/scroll'
${CHANNEL_IMPORT}

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>
const sig = (name: string, value: () => unknown) => ({ label: <code>{name}</code>, value })
const SPY: [string, string][] = [['intro', 'Giriş'], ['setup', 'Kurulum'], ['usage', 'Kullanım'], ['faq', 'Sorular']]
const DIRECTION: Record<string, string> = { up: 'yukarı', down: 'aşağı', none: '—' }

export function ScrollDemo() {
  const s = scroll()
  let $locks: (() => void)[] = []
  let $saved = ''
  let $offset = 8
  onCleanup(() => { for (const r of $locks) r(); configureScroll({ offset: 64 }) })
  // the box the scrollspy watches (its own scroll, not the page's)
  const box = (<div class="spybox" tabindex="0" aria-label="Kaydırılabilir belge">{SPY.map(([id, title]) => <section id={'spy-' + id}>
    <h3>{title}</h3>
    <p class="muted">Bu bölümü kaydır; soldaki içindekiler okunan bölümü işaretler. scrollspy kutunun kendisini dinler.</p>
    <p class="muted">Uzun metin yerine boşluk: bölüm yüksekliği gerçek bir belgeyi taklit eder.</p>
  </section>)}</div>) as HTMLElement
  const ids = SPY.map(([id]) => 'spy-' + id)
  let $spyVersion = 0
  let spy = s.spy(ids, { root: box, offset: $offset })
  onCleanup(() => spy.stop())
  // a new offset: a new spy (the version makes active() read the new one)
  const setOffset = (v: number) => { $offset = v; spy.stop(); spy = s.spy(ids, { root: box, offset: v }); $spyVersion++ }
  const active = () => { $spyVersion; return spy.active() }
  const jump = (id: string) => { const el = box.querySelector<HTMLElement>('#spy-' + id); if (el) box.scrollTo({ top: el.offsetTop - box.offsetTop - $offset, behavior: 'smooth' }) }
  return <Stack gap={3}>
    <KeyValue columns={2} items={[
      sig('y()', () => Math.round(s.y()) + ' px'),
      sig('direction()', () => DIRECTION[s.direction()]),
      sig('progress()', () => '%' + Math.round(s.progress() * 100)),
      sig('locked()', () => yes(s.locked())),
    ]} />
    <Progress value={() => s.progress() * 100} label="Sayfa ilerlemesi" />
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="secondary" on:click={() => { $locks = [...$locks, s.lock()] }}>Kilitle ({() => $locks.length})</Button>
      <Button variant="secondary" disabled={() => !$locks.length} on:click={() => { $locks[$locks.length - 1]?.(); $locks = $locks.slice(0, -1) }}>Bir kilidi aç</Button>
      <Button variant="ghost" on:click={() => { s.save('demo'); $saved = Math.round(s.y()) + ' px kaydedildi' }}>Konumu kaydet</Button>
      <Button variant="ghost" disabled={() => !$saved} on:click={() => s.restore('demo')}>Kaydedilen konuma dön</Button>
      {() => ($saved ? <span class="muted">{$saved}</span> : null)}
    </Stack>
    <div class="spy">
      <nav aria-label="İçindekiler"><ol class="toc">{SPY.map(([id, title]) => <li>
        <a href={'#spy-' + id} aria-current={() => (active() === 'spy-' + id ? 'true' : null)} on:click={(e: Event) => { e.preventDefault(); jump(id) }}>{title}</a>
      </li>)}</ol></nav>
      {box}
    </div>
    <Field label={() => 'Scrollspy payı: ' + $offset + ' px'}><Slider value={$offset} onChange={setOffset} min={0} max={160} step={4} /></Field>
  </Stack>
}
${EVENTS}`
const SCROLL_CSS = `/* the table of contents beside the box it follows (under it when narrow) */
.spy { display: grid; grid-template-columns: minmax(7rem, 10rem) minmax(0, 1fr); gap: var(--m-space-3); }
@media (max-width: 30rem) { .spy { grid-template-columns: minmax(0, 1fr); } }
.toc { display: grid; gap: var(--m-space-1); margin: 0; padding: 0; list-style: none; }
.toc a { display: block; padding: var(--m-space-1) var(--m-space-2); border-inline-start: 2px solid var(--m-border); color: var(--m-muted); text-decoration: none; }
.toc a[aria-current="true"] { border-inline-start-color: var(--m-primary); color: var(--m-text); font-weight: 600; }
.spybox { block-size: 16rem; overflow: auto; overscroll-behavior: contain; padding: 0 var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); }
.spybox section { min-block-size: 11rem; }
${EVENTS_CSS}`

// ------------------------------------------------------------------ Presence
const PRESENCE_TSX = `import { onCleanup } from 'march'
import { Badge, Button, KeyValue, Stack, Toggle } from 'march/ui'
import { presence, configurePresence, type PresenceState } from 'march/managers/presence'
${CHANNEL_IMPORT}

const sig = (name: string, value: () => unknown) => ({ label: <code>{name}</code>, value })
const time = (ms: number | null) => (ms ? new Date(ms).toLocaleTimeString('tr') : '—')
const P_TEXT: Record<PresenceState, string> = { active: 'etkin', idle: 'boşta', away: 'uzakta', offline: 'çevrimdışı' }
const P_TONE: Record<PresenceState, string> = { active: 'success', idle: 'warn', away: 'neutral', offline: 'danger' }
const TEAM = ['Deniz', 'Ece', 'Mert', 'Ada']
const STATES: PresenceState[] = ['active', 'active', 'idle', 'away', 'offline']

export function PresenceDemo() {
  let $sent: string[] = []
  let $team = false
  // report: what would go to the server when this user's state changes (here, a list)
  configurePresence({ report: (s) => { $sent = [time(Date.now()) + ' · sunucuya: ' + P_TEXT[s], ...$sent].slice(0, 5) }, heartbeat: 0 })
  let timer: ReturnType<typeof setInterval> | null = null
  // the team's states as a server would send them: setPeer / removePeer
  const simulate = (on: boolean) => {
    $team = on
    if (timer) clearInterval(timer)
    timer = null
    if (!on) { for (const n of TEAM) presence().removePeer(n); return }
    const step = () => { for (const n of TEAM) if (Math.random() < 0.5 || !presence().peers().some((p) => p.id === n)) presence().setPeer(n, STATES[Math.floor(Math.random() * STATES.length)]!) }
    step()
    timer = setInterval(step, 3000)
  }
  onCleanup(() => { simulate(false); configurePresence({ report: null, heartbeat: 30_000 }) })
  const dot = (s: PresenceState) => <Badge tone={P_TONE[s]} dot>{P_TEXT[s]}</Badge>
  return <Stack gap={3}>
    <KeyValue columns={2} items={[
      sig('state()', () => dot(presence().state())),
      sig('overall()', () => dot(presence().overall())),
      sig('since()', () => time(presence().since())),
      sig('tabs()', () => presence().tabs().length ? presence().tabs().map((t) => t.id + ': ' + P_TEXT[t.state]).join(', ') : 'yalnız bu sekme'),
    ]} />
    <ul class="log">{() => ($sent.length ? $sent.map((m) => <li>{m}</li>) : <li>Henüz bildirim yok.</li>)}</ul>
    <Toggle value={$team} onChange={simulate} label="Takımı canlandır (sunucudan gelen durumlar)" />
    {() => ($team ? <Stack direction="row" gap={3} wrap>{presence().peers().map((p) => <span class="peer"><strong>{p.id}</strong>{dot(p.state)}</span>)}</Stack> : null)}
  </Stack>
}
${EVENTS}`
const PRESENCE_CSS = `.peer { display: inline-flex; align-items: center; gap: var(--m-space-1); }
${LOG_CSS}${EVENTS_CSS}`

// ------------------------------------------------------------------ Sync
const SYNC_TSX = `import { onCleanup, signal } from 'march'
import { Badge, Button, Card, Field, Segmented, Slider, Stack, TextInput, Toggle } from 'march/ui'
import { sync, configureSync, type SyncItem } from 'march/managers/sync'
${CHANNEL_IMPORT}

type Answer = 'ok' | 'busy' | 'reject'
interface Note { text: string }
interface Write { body?: unknown }
const time = (ms: number | null) => (ms ? new Date(ms).toLocaleTimeString('tr') : '—')
const STATUS: Record<string, [string, string]> = { idle: ['success', 'eşit'], syncing: ['info', 'gönderiliyor'], offline: ['warn', 'çevrimdışı, bekliyor'], waiting: ['warn', 'yeniden deneyecek'], error: ['danger', 'reddedilen var'] }

// A stand-in for the server: of a Net, sync() uses online() and request(). An error's status decides what happens next:
// 503 is tried again later, 422 is refused for good.
const online = signal(true)
const answer = signal<Answer>('ok')
const received = signal<string[]>([])
let delay = 400
const fail = (status: number, message: string) => Object.assign(new Error(message), { status })
const server = {
  online,
  async request(r: Write) {
    await new Promise((done) => setTimeout(done, delay))
    if (!online.peek()) throw fail(0, 'Çevrimdışı')
    if (answer.peek() === 'busy') throw fail(503, 'Sunucu meşgul')
    if (answer.peek() === 'reject') throw fail(422, 'Geçersiz not')
    received.update((l) => [(r.body as Note).text, ...l].slice(0, 6))
    return { saved: true }
  },
}

export function SyncDemo() {
  configureSync({ net: server as never, storageKey: 'sc.sync.demo', retry: { delay: 1000, factor: 2, max: 8000, count: 5 } })
  onCleanup(() => configureSync({ net: null, storageKey: 'm.sync' }))
  let $text = ''
  let $delay = 400
  const add = () => {
    const t = $text.trim() || 'Not ' + new Date().toLocaleTimeString('tr')
    sync().enqueue({ url: '/demo/notes', method: 'POST', body: { text: t } })
    $text = ''
  }
  const row = (x: SyncItem) => <li class="qrow">
    <span><strong>{(x.body as Note).text}</strong> <span class="muted">{x.method} {x.url}</span></span>
    <Stack direction="row" gap={2} align="center" wrap>
      {x.failed ? <Badge tone="danger">reddedildi</Badge> : x.tries ? <Badge tone="warn">{x.tries + '. deneme'}</Badge> : <Badge tone="neutral">sırada</Badge>}
      {x.error ? <span class="muted">{x.error}</span> : null}
      <Button size="sm" variant="ghost" on:click={() => sync().retry(x.id)}>Şimdi dene</Button>
      <Button size="sm" variant="ghost" on:click={() => sync().remove(x.id)}>Kaldır</Button>
    </Stack>
  </li>
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <Toggle value={!online()} onChange={(v: boolean) => online.set(!v)} label="Çevrimdışı" />
      {() => { const [tone, label] = STATUS[sync().status()] ?? ['neutral', sync().status()]; return <Badge tone={tone} dot>{label}</Badge> }}
      <span class="muted">bekleyen {() => sync().pending()} · son eşitleme {() => time(sync().lastSync())}</span>
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <TextInput bind:value={$text} placeholder="Not yaz…" aria-label="Not" on:keydown={(e: KeyboardEvent) => { if (e.key === 'Enter') add() }} />
      <Button variant="primary" on:click={add}>Not ekle</Button>
      <Button variant="secondary" disabled={() => !sync().queue().length} on:click={() => sync().retry()}>Hepsini şimdi dene</Button>
    </Stack>
    <ul class="queue">{() => sync().queue().length ? sync().queue().map(row) : <li class="muted">Kuyruk boş.</li>}</ul>
    <Card title="Sunucuya ulaşanlar" subtitle="/demo/notes">
      <ul class="log">{() => received().length ? received().map((s) => <li>{s}</li>) : <li>Henüz yok.</li>}</ul>
    </Card>
    <Card title="Seçenekler" subtitle="Sunucu">
      <Field label="Sunucu yanıtı"><Segmented value={answer()} onChange={(v: Answer) => answer.set(v)} options={[{ value: 'ok', label: '200 kaydet' }, { value: 'busy', label: '503 meşgul' }, { value: 'reject', label: '422 reddet' }]} /></Field>
      <Field label={() => 'Gecikme: ' + $delay + ' ms'}><Slider value={$delay} onChange={(v: number) => { $delay = v; delay = v }} min={0} max={3000} step={100} /></Field>
    </Card>
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Session
const SESSION_TSX = `import { onCleanup } from 'march'
import { Alert, Badge, Button, Card, Field, Progress, Slider, Stack, Toggle, toast } from 'march/ui'
import { session, configureSession } from 'march/managers/session'
${CHANNEL_IMPORT}

const secs = (ms: number) => Math.ceil(ms / 1000) + ' sn'

export function SessionDemo() {
  let $duration = 40
  let $warn = 15
  let $activity = true
  const apply = () => configureSession({ duration: $duration * 1000, warnBefore: $warn * 1000, extendOnActivity: $activity, extendEvery: 5000, storageKey: 'sc.session.demo',
    onExpire: () => toast('Süre doldu: kullanıcı çıkışa yönlendirilir', { kind: 'warn' }) })
  apply()
  // back to the defaults when the example goes away
  onCleanup(() => { session().end(); configureSession({ duration: 30 * 60_000, warnBefore: 2 * 60_000, extendOnActivity: true, extendEvery: 30_000, storageKey: 'm.session', onExpire: null }) })
  // a new option re-creates the manager: a running session starts again with it
  const restart = (f: () => void) => { const was = session().active(); f(); apply(); if (was) session().start() }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      {() => (session().active() ? <Badge tone={session().warning() ? 'warn' : 'success'} dot>{'kalan ' + secs(session().remaining())}</Badge>
        : session().expired() ? <Badge tone="danger" dot>süre doldu</Badge> : <Badge tone="neutral" dot>başlamadı</Badge>)}
      <Button variant="primary" on:click={() => session().start()}>{() => (session().active() ? 'Yeniden başlat' : 'Başlat')}</Button>
      <Button variant="ghost" disabled={() => !session().active()} on:click={() => session().end()}>Çıkış</Button>
    </Stack>
    <Progress value={() => (session().active() ? (session().remaining() / ($duration * 1000)) * 100 : 0)} tone={() => (session().warning() ? 'warn' : 'primary')} label="Kalan süre" />
    {() => (session().warning() ? <Alert tone="warn" title="Süre dolmak üzere">
      <Stack direction="row" gap={2} align="center" wrap><span>{secs(session().remaining())} içinde çıkış yapılacak.</span><Button size="sm" variant="primary" on:click={() => session().extend()}>Uzat</Button></Stack>
    </Alert> : null)}
    <Card title="Seçenekler" subtitle="Session">
      <Field label={() => 'Süre: ' + $duration + ' sn'}><Slider value={$duration} onChange={(v: number) => restart(() => { $duration = v; if ($warn >= v) $warn = Math.max(5, v - 5) })} min={15} max={180} step={5} /></Field>
      <Field label={() => 'Uyarı: son ' + $warn + ' sn'}><Slider value={$warn} onChange={(v: number) => restart(() => { $warn = Math.min(v, $duration - 5) })} min={5} max={60} step={5} /></Field>
      <Toggle value={$activity} onChange={(v: boolean) => restart(() => { $activity = v })} label="Etkinlik süreyi uzatsın (en çok 5 sn'de bir)" />
    </Card>
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Permission
const STATE_HELPERS = `const STATE_TONE: Record<string, string> = { granted: 'success', denied: 'danger', prompt: 'info', unsupported: 'neutral' }
const STATE_TEXT: Record<string, string> = { granted: 'izinli', denied: 'reddedildi', prompt: 'sorulmadı', unsupported: 'desteklenmiyor', blocked: 'engellendi' }`
const PERMISSION_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Stack, Toggle, confirm } from 'march/ui'
import { permissions, configurePermissions, type PermissionKind } from 'march/managers/permission'
import { consent } from 'march/managers/consent'
${CHANNEL_IMPORT}

${STATE_HELPERS}
const PERMS: [PermissionKind, string][] = [['geolocation', 'Konum'], ['notifications', 'Bildirim'], ['camera', 'Kamera'], ['microphone', 'Mikrofon'],
  ['clipboard-read', 'Pano okuma'], ['persistent-storage', 'Kalıcı depolama'], ['screen-wake-lock', 'Ekranı açık tut'], ['midi', 'MIDI']]

export function PermissionDemo() {
  let $needConsent = false
  let $explain = true
  let $last = ''
  // a permission tied to a consent category: no browser prompt until the user agrees to that category
  const setNeed = (v: boolean) => { $needConsent = v; configurePermissions({ consent: v ? { geolocation: 'preferences', notifications: 'preferences' } : {} }) }
  onCleanup(() => configurePermissions({ consent: {} }))
  const ask = async (name: PermissionKind, label: string) => {
    const r = await permissions().request(name, $explain ? { rationale: () => confirm({ title: label + ' izni', message: 'Bu demo, ' + label.toLowerCase() + ' iznini tarayıcının kendi penceresiyle ister. Devam edilsin mi?', ok: 'Devam', cancel: 'Vazgeç' }) } : {})
    $last = label + ': ' + (STATE_TEXT[r] ?? r)
  }
  return <Stack gap={3}>
    <ul class="queue">{PERMS.map(([name, label]) => <li class="qrow">
      <span><strong>{label}</strong> <code class="muted">{name}</code></span>
      <Stack direction="row" gap={2} align="center" wrap>
        {() => <Badge tone={STATE_TONE[permissions().state(name)] ?? 'neutral'} dot>{STATE_TEXT[permissions().state(name)]}</Badge>}
        {() => (!permissions().consented(name) ? <Badge tone="warn">rıza yok</Badge> : null)}
        {() => (permissions().state(name) === 'prompt' ? <Button size="sm" disabled={() => permissions().pending(name)} on:click={() => ask(name, label)}>İste</Button> : null)}
        {() => (permissions().state(name) === 'denied' ? <span class="muted">site ayarlarından açılır</span> : null)}
      </Stack>
    </li>)}</ul>
    {() => ($last ? <p>Son sonuç: <strong>{$last}</strong></p> : null)}
    <Card title="Seçenekler" subtitle="Permission">
      <Toggle bind:value={$explain} label="Tarayıcı penceresinden önce açıklama göster (rationale)" />
      <Toggle value={$needConsent} onChange={setNeed} label="Konum ve bildirim için Tercihler rızası gereksin" />
      {() => ($needConsent ? <Stack direction="row" gap={2} align="center" wrap>
        {() => (consent.has('preferences') ? <Badge tone="success" dot>Tercihler rızası var</Badge> : <Badge tone="warn" dot>Tercihler rızası yok</Badge>)}
        <Button size="sm" variant="secondary" on:click={() => consent.save({ ...consent.choices(), preferences: !consent.has('preferences') })}>{() => (consent.has('preferences') ? 'Rızayı kaldır' : 'Rıza ver')}</Button>
      </Stack> : null)}
    </Card>
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Location
const LOCATION_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Field, KeyValue, Segmented, Stack, Toggle } from 'march/ui'
import { locator, configureLocation, type GeoPoint } from 'march/managers/location'
${CHANNEL_IMPORT}

interface Place extends GeoPoint { label: string }
// one row of the signal list: the call as its label (live, when it is a function), its live value
const sig = (name: string | (() => string), value: () => unknown) => ({ label: () => <code>{typeof name === 'string' ? name : name()}</code>, value })
const PLACES: Record<string, Place> = { ist: { label: 'İstanbul', lat: 41.0082, lng: 28.9784 }, ank: { label: 'Ankara', lat: 39.9334, lng: 32.8597 },
  izm: { label: 'İzmir', lat: 38.4237, lng: 27.1428 }, ldn: { label: 'Londra', lat: 51.5072, lng: -0.1276 } }
const LOC_TEXT: Record<string, string> = { idle: 'hazır', locating: 'konum alınıyor…', watching: 'izleniyor', denied: 'izin verilmedi', blocked: 'rıza yok',
  unavailable: 'konum bulunamadı', timeout: 'zaman aşımı', unsupported: 'desteklenmiyor' }

export function LocationDemo() {
  let $place = 'ank'
  let $high = false
  const setHigh = (v: boolean) => { $high = v; configureLocation({ highAccuracy: v }) }
  onCleanup(() => { locator().stop(); configureLocation({ highAccuracy: false }) })
  const km = () => { const d = locator().distanceTo(PLACES[$place]!); return Number.isNaN(d) ? '—' : (d / 1000).toLocaleString('tr', { maximumFractionDigits: 1 }) + ' km' }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      {/* nothing is asked until the button is pressed */}
      <Button variant="primary" disabled={() => locator().status() === 'locating'} on:click={() => locator().locate().catch(() => {})}>Konumumu bul</Button>
      {() => (locator().watching() ? <Button variant="secondary" on:click={() => locator().stop()}>İzlemeyi durdur</Button> : <Button variant="secondary" on:click={() => locator().watch()}>İzle</Button>)}
      <Badge tone={() => (['denied', 'blocked', 'unavailable', 'timeout'].includes(locator().status()) ? 'danger' : locator().position() ? 'success' : 'neutral')} dot>{() => LOC_TEXT[locator().status()]}</Badge>
    </Stack>
    <KeyValue columns={2} items={[
      sig('position()', () => { const p = locator().position(); return p ? p.lat.toFixed(5) + ', ' + p.lng.toFixed(5) : '—' }),
      sig('accuracy', () => { const p = locator().position(); return p ? '± ' + Math.round(p.accuracy) + ' m' : '—' }),
      sig('error()', () => locator().error() ?? '—'),
      sig(() => 'distanceTo(' + PLACES[$place]!.label + ')', km),
    ]} />
    <Card title="Seçenekler" subtitle="Location">
      <Field label="Mesafe"><Segmented bind:value={$place} options={Object.entries(PLACES).map(([value, p]) => ({ value, label: p.label }))} /></Field>
      <Toggle value={$high} onChange={setHigh} label="Yüksek doğruluk (GPS; sonraki istekte)" />
    </Card>
  </Stack>
}
${EVENTS}`

// ------------------------------------------------------------------ Notification
const NOTIFICATION_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Field, Segmented, Stack, TextInput, Toggle, toast } from 'march/ui'
import { notifications, configureNotifications } from 'march/managers/notification'
${CHANNEL_IMPORT}

${STATE_HELPERS}
const KIND_TONE: Record<string, string> = { info: 'info', success: 'success', warn: 'warn', danger: 'danger' }
const KIND_TEXT: Record<string, string> = { info: 'bilgi', success: 'başarılı', warn: 'uyarı', danger: 'hata' }
const time = (ms: number | null) => (ms ? new Date(ms).toLocaleTimeString('tr') : '—')

export function NotificationDemo() {
  let $title = 'Yükleme bitti'
  let $body = 'rapor.pdf hazır'
  let $kind = 'success'
  let $via = 'auto'
  let $native = 'hidden'
  onCleanup(() => configureNotifications({ native: 'hidden' }))
  const setNative = (v: string) => { $native = v; configureNotifications({ native: v as 'hidden' | 'always' | 'never' }) }
  // one notify(): a toast while the tab is visible (or without permission), a system notification while it is hidden
  const send = () => notifications().notify({ title: $title, body: $body, kind: $kind as 'success', via: $via as 'auto', onClick: () => toast('Bildirime tıklandı') })
  const later = () => { setTimeout(send, 5000); toast('5 sn içinde gönderilecek: başka sekmeye geç') }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Field label="Başlık"><TextInput bind:value={$title} /></Field>
      <Field label="Metin"><TextInput bind:value={$body} /></Field>
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="primary" on:click={send}>Gönder</Button>
      <Button variant="secondary" on:click={later}>5 sn sonra gönder</Button>
      {() => (notifications().permission() === 'prompt' ? <Button variant="ghost" on:click={() => notifications().request()}>Bildirim izni iste</Button>
        : <Badge tone={STATE_TONE[notifications().permission()] ?? 'neutral'} dot>{'bildirim izni: ' + STATE_TEXT[notifications().permission()]}</Badge>)}
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      <strong>Gelen kutusu</strong><Badge count={() => notifications().unread()} />
      <Button size="sm" variant="ghost" on:click={() => notifications().markRead()}>Tümünü okundu say</Button>
      <Button size="sm" variant="ghost" on:click={() => notifications().clear()}>Temizle</Button>
    </Stack>
    <ul class="queue">{() => notifications().inbox().length ? notifications().inbox().slice(0, 6).map((r) => <li class="qrow">
      <span class={r.read ? 'muted' : ''}><strong>{r.title}</strong> {r.body}</span>
      <Stack direction="row" gap={2} align="center" wrap>
        <Badge tone={KIND_TONE[r.kind] ?? 'neutral'}>{KIND_TEXT[r.kind] ?? r.kind}</Badge>
        <Badge tone="neutral">{r.via === 'native' ? 'sistem' : r.via === 'toast' ? 'toast' : 'gitmedi'}</Badge>
        <span class="muted">{time(r.at)}</span>
      </Stack>
    </li>) : <li class="muted">Boş.</li>}</ul>
    <Card title="Seçenekler" subtitle="Notification">
      <Field label="Tür"><Segmented bind:value={$kind} options={[{ value: 'info', label: 'Bilgi' }, { value: 'success', label: 'Başarılı' }, { value: 'warn', label: 'Uyarı' }, { value: 'danger', label: 'Hata' }]} /></Field>
      {() => (notifications().permission() === 'granted' ? <>
        <Field label="Bu mesaj"><Segmented bind:value={$via} options={[{ value: 'auto', label: 'Otomatik' }, { value: 'native', label: 'Sistem' }, { value: 'toast', label: 'Toast' }]} /></Field>
        <Field label="Sistem bildirimi ne zaman"><Segmented value={$native} onChange={setNative} options={[{ value: 'hidden', label: 'Sekme gizliyken' }, { value: 'always', label: 'Her zaman' }, { value: 'never', label: 'Hiç' }]} /></Field>
      </> : <p class="muted">İzin verilince sistem bildirimi seçenekleri burada görünür.</p>)}
    </Card>
  </Stack>
}
${EVENTS}`

// the closing sentence of every section: the Events component beside the manager
const FEED = "Alttaki Events bileşeni managers kanalını (onManager) dinler: önizlemedeki her yönetici olayı orada anında görünür."
const example = (id: string, title: string, text: unknown, label: string, files: ExampleFile[]) =>
  <CodePanel id={id} title={title} text={text}><div class="cp-tall"><ExampleIde label={label} files={files} /></div></CodePanel>

export default function ManagersEnv(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "idle": () => example("idle-ornek", "Idle: kullanıcı boşta mı?",
      <p>İşaretçi, klavye, tekerlek, dokunma ve kaydırma etkinlik sayılır; süre dolunca <code>idle().idle()</code> true olur, ilk hareket <code>onActive</code> çağırır. Yönetici çalıştığı belgeyi, yani önizlemeyi izler: fareyi önizlemede gezdir, sonra bırak ve bekle. {FEED}</p>,
      "Idle", [{ name: "IdleDemo.tsx", code: IDLE_TSX }, { name: "idle.css", code: EVENTS_CSS }]),
    "presence": () => example("presence-ornek", "Presence: kullanıcı burada mı?",
      <p>Idle, Window ve bağlantıdan tek durum çıkar: etkin, boşta, uzakta (sekme gizli), çevrimdışı; birden çok sekmede en etkin olanı kazanır, durum değişince <code>report</code> ile sunucuya bildirilir ve başka kişilerin durumu <code>setPeer</code> ile tutulur. {FEED}</p>,
      "Presence", [{ name: "PresenceDemo.tsx", code: PRESENCE_TSX }, { name: "presence.css", code: PRESENCE_CSS }]),
    "sync": () => example("sync-ornek", "Sync: çevrimdışı kuyruk ve yeniden deneme",
      <p>Yazılanlar kalıcı bir kuyrukta bekler ve bağlantı gelince sırayla gider: geçici hata (503) geri çekilerek yeniden denenir, 4xx reddedilip elle denenene kadar kalır, <code>Idempotency-Key</code> tekrar gönderimin iki kez uygulanmasını önler. Sunucu, <code>configureSync({"{ net }"})</code> ile verilen küçük bir taklittir; çevrimdışı yap, not ekle, önizlemeyi yeniden çalıştır: kuyruk durur. {FEED}</p>,
      "Sync", [{ name: "SyncDemo.tsx", code: SYNC_TSX }, { name: "sync.css", code: QUEUE_CSS + LOG_CSS + EVENTS_CSS }]),
    "session": () => example("session-ornek", "Session: süre ve uyarı",
      <p>Oturum süresi, bitmeden önce uyarı, etkinlikle uzama ve sekmeler arası tek son tarih: bir sekmede uzatmak hepsini uzatır, çıkış hepsinden çıkarır. Uyarı penceresinde etkinlik süreyi uzatmaz, açık onay (<code>extend()</code>) gerekir. {FEED}</p>,
      "Session", [{ name: "SessionDemo.tsx", code: SESSION_TSX }, { name: "session.css", code: EVENTS_CSS }]),
    "permission": () => example("permission-ornek", "Permission: izin durumu ve istek akışı",
      <p>Her iznin durumu sinyaldir ve site ayarlarından değişince de güncellenir; istek yalnız tıklamayla yapılır, önce kendi açıklamanı (<code>rationale</code>) gösterebilirsin. Bir izin rıza kategorisine bağlanırsa, kullanıcı o kategoriye onay vermeden tarayıcı penceresi hiç açılmaz. {FEED}</p>,
      "Permission", [{ name: "PermissionDemo.tsx", code: PERMISSION_TSX }, { name: "permission.css", code: QUEUE_CSS + EVENTS_CSS }]),
    "location": () => example("location-ornek", "Location: konum",
      <p>Hiçbir şey kendiliğinden sorulmaz; konum yalnız düğmeye basınca istenir. Sonuç, hata ve izleme durumu sinyaldir, <code>distanceTo</code> ile mesafe yerleşiktir. {FEED}</p>,
      "Location", [{ name: "LocationDemo.tsx", code: LOCATION_TSX }, { name: "location.css", code: EVENTS_CSS }]),
    "notification": () => example("notification-ornek", "Notification: tarayıcı bildirimi ve uygulama içi toast",
      <p>Tek <code>notify()</code>: sekme görünürken ya da izin yokken mesaj önizlemenin içinde toast olur, sekme gizliyken ve izin varken sistem bildirimine gider; hepsi gelen kutusunda okunmamış sayısıyla tutulur. "5 sn sonra gönder"e bas ve başka sekmeye geç. {FEED}</p>,
      "Notification", [{ name: "NotificationDemo.tsx", code: NOTIFICATION_TSX }, { name: "notification.css", code: QUEUE_CSS + EVENTS_CSS }]),
    "window": () => example("window-ornek", "Window: görünürlük, odak, sekmeler",
      <p>Bu sayfayı ikinci bir sekmede aç: her sekmedeki önizleme bir sekme sayılır; sayı, lider sekme ve mesajlar BroadcastChannel üzerinden canlıdır, lider ortak işi (yoklama, soket) tek sekmede çalıştırır. <code>focused()</code> önizlemenin odağını izler: içine tıkla. {FEED}</p>,
      "Window", [{ name: "WindowDemo.tsx", code: WINDOW_TSX }, { name: "window.css", code: LOG_CSS + EVENTS_CSS }]),
    "scroll": () => example("scroll-ornek", "Scroll: konum, kilit, geri yükleme, scrollspy",
      <p>Konum, yön ve ilerleme önizlemenin kendi sayfasının sinyalleridir: önizlemeyi kaydır. Kilit iç içe sayılır ve kaydırma çubuğu genişliği korunur, konum anahtarla kaydedilip geri yüklenir (sessionStorage); scrollspy kendi kutusunu dinler. {FEED}</p>,
      "Scroll", [{ name: "ScrollDemo.tsx", code: SCROLL_TSX }, { name: "scroll.css", code: SCROLL_CSS }]),
    "device": () => example("device-ornek", "Device: bu cihaz neler yapabilir?",
      <p>Bellek, çekirdek, dokunma noktası, piksel oranı, ağ türü ve pil sinyaldir; yanında yeteneklerin listesi ve <code>lowEnd()</code> eşikleri. Ağ ayarını (DevTools › Network) değiştir ya da pencereyi başka ekrana taşı: değerler güncellenir. {FEED}</p>,
      "Device", [{ name: "DeviceDemo.tsx", code: DEVICE_TSX }, { name: "device.css", code: EVENTS_CSS }]),
  }
  return <Hub section="/managers-env" topics={TOPICS} kicker="Temel › Yöneticiler" title="Ortam yöneticileri" lead="Kullanıcının ve cihazın durumu için uygulama genelinde hizmetler: boşta olma, çevrimdışı eşitleme, cihaz yetenekleri, izinler, konum, bildirimler, sekmeler, kaydırma, oturum süresi ve varlık. Hepsi tek örnek, ilk kullanımda başlar ve olaylarını managers kanalına yayınlar." render={RENDER} params={props.params} />
}
