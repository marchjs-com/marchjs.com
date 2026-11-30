// Operations managers: FeatureFlag, Log, Performance, RateLimit, each in MarchIDE's example layout (the preview and the
// code that draws it). Every example also lists the manager events it causes on the "managers" channel.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/managers-ops.ts";

// the event list every example ends with: the CSS it shares
const EVENTS_CSS = `.events { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--m-space-1); font-size: var(--m-text-sm); }
.events li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-inline-size: 0; overflow-wrap: anywhere; }
`

const FLAGS_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Field, Segmented, Slider, Stack } from 'march/ui'
import { flags, configureFlags, bucket } from 'march/managers/flags'
import { onManager } from 'march/managers/channels'

interface Entry { topic: string; detail: string }
const show = (d: unknown) => { try { return d === undefined ? '' : JSON.stringify(d).slice(0, 70) } catch { return '…' } }

export function FeatureFlags() {
  let $percent = 30
  let $user = 'kullanici-42'
  // a gradual rollout, an A/B test, a fixed value and a condition; overrides on this device are kept under a key of
  // the example's own ("example.")
  const apply = () => configureFlags({ user: () => $user, overrideKey: 'example.flags.override', flags: {
    newCheckout: { percent: $percent },
    pricing: { variants: { monthly: 50, annual: 50 } },
    compactTables: true,
    betaSearch: { when: () => $user.startsWith('beta') },
  } })
  apply()
  onCleanup(() => configureFlags({ flags: {}, user: null }))
  const src = { rule: 'neutral', remote: 'info', override: 'warning' } as const

  // every manager event, newest first (the "managers" channel)
  let $events: Entry[] = []
  onManager('*', (m) => { $events = [{ topic: m.topic, detail: show(m.detail) }, ...$events].slice(0, 5) })

  return <Stack gap={3}>
    {/* feature:name shows an element while the flag is on, ={false} while it is off, ="annual" for that variant */}
    <div class="cols">
      <div class="flag" feature:newCheckout><Badge tone="success">Yeni ödeme akışı</Badge><p>Tek sayfa, cüzdan ile öde.</p></div>
      <div class="flag" feature:newCheckout={false}><Badge tone="neutral">Eski ödeme akışı</Badge><p>Üç adımlı form.</p></div>
      <div class="flag" feature:pricing="annual"><Badge tone="info">Fiyat: yıllık varyant</Badge><p>2 ay bedava.</p></div>
      <div class="flag" feature:pricing="monthly"><Badge tone="info">Fiyat: aylık varyant</Badge><p>İstediğin zaman bırak.</p></div>
    </div>
    <p class="m-muted">{() => 'Kullanıcı ' + $user + ' → newCheckout kovası ' + bucket($user, 'newCheckout') + ' (eşik ' + $percent + ')'}</p>
    <table class="flags">
      <thead><tr><th>Bayrak</th><th>Kural</th><th>Değer</th><th>Kaynak</th><th>Bu cihazda zorla</th></tr></thead>
      <tbody>{() => flags().list().map((f) => <tr>
        <td><code>{f.name}</code></td><td>{f.rule}</td><td>{String(f.value)}</td><td><Badge tone={src[f.source]}>{f.source}</Badge></td>
        <td><Stack direction="row" gap={1}>
          <Button size="sm" variant="ghost" on:click={() => flags().override(f.name, typeof f.value === 'string' ? (f.value === 'annual' ? 'monthly' : 'annual') : !f.value)}>Çevir</Button>
          {f.source === 'override' ? <Button size="sm" variant="ghost" on:click={() => flags().override(f.name, null)}>Kaldır</Button> : null}
        </Stack></td>
      </tr>)}</tbody>
    </table>
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" on:click={() => flags().load({ compactTables: false })}>Uzak değerleri yükle</Button>
      <Button variant="ghost" on:click={() => flags().clearOverrides()}>Zorlamaları temizle</Button>
    </Stack>
    <Card title="Seçenekler" subtitle="FeatureFlag">
      <Field label="newCheckout açılış yüzdesi"><Slider bind:value={$percent} onChange={() => apply()} min={0} max={100} step={5} format={(v: number) => '%' + v} /></Field>
      <Field label="Kullanıcı kimliği"><Segmented bind:value={$user} onChange={() => apply()} options={['kullanici-42', 'kullanici-7', 'beta-3'].map((v) => ({ value: v, label: v }))} /></Field>
    </Card>
    <ol class="events" aria-live="polite">{() => ($events.length
      ? $events.map((e) => <li><Badge tone="info">{e.topic}</Badge><span class="m-muted">{e.detail}</span></li>)
      : <li class="m-muted">Henüz olay yok: bir bayrağı çevir.</li>)}</ol>
  </Stack>
}
`
const FLAGS_CSS = `.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--m-space-3); }
.flag { padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-3); }
.flag p { margin: var(--m-space-1) 0 0; }
.flags { inline-size: 100%; border-collapse: collapse; font-size: var(--m-text-sm); display: block; overflow-x: auto; }
.flags th, .flags td { text-align: start; padding: var(--m-space-1) var(--m-space-2); border-block-end: 1px solid var(--m-border); white-space: nowrap; }
${EVENTS_CSS}`

const LOG_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Segmented, Stack, Toggle } from 'march/ui'
import { logger, configureLog, consoleTransport, memoryTransport, beaconTransport, type Level } from 'march/managers/log'
import { onManager } from 'march/managers/channels'

interface Entry { topic: string; detail: string }
const show = (d: unknown) => { try { return d === undefined ? '' : JSON.stringify(d).slice(0, 70) } catch { return '…' } }

export function Log() {
  const mem = memoryTransport(30)
  let $allow = false
  let $batches: string[] = []
  // the beacon sends warn and above in packs of 3, only while allowed; here send() only records the pack
  const beacon = beaconTransport('/log', { batch: 3, minLevel: 'warn', allow: () => $allow, send: (_u, body) => {
    $batches = [new Date().toLocaleTimeString() + ' · ' + (JSON.parse(body) as unknown[]).length + ' kayıt', ...$batches].slice(0, 4)
    return true
  } })
  configureLog({ level: 'info', transports: [mem, consoleTransport(), beacon] })
  onCleanup(() => configureLog({ level: 'info', transports: [consoleTransport()] }))
  // a child logger: its scope and fields go into every entry; card and password are masked
  const log = logger().child('checkout', { cart: 3 })
  let $level: Level = 'info'

  let $events: Entry[] = []
  onManager('*', (m) => { $events = [{ topic: m.topic, detail: show(m.detail) }, ...$events].slice(0, 5) })

  return <Stack gap={3}>
    <Segmented bind:value={$level} onChange={(v: Level) => logger().setLevel(v)} options={(['debug', 'info', 'warn', 'error'] as const).map((v) => ({ value: v, label: v }))} />
    <Stack direction="row" gap={2} wrap>
      <Button size="sm" variant="ghost" on:click={() => log.debug('sepet hesaplandı', { ms: 3 })}>debug</Button>
      <Button size="sm" variant="secondary" on:click={() => log.info('ödeme başladı', { amount: 420 })}>info</Button>
      <Button size="sm" variant="secondary" on:click={() => log.warn('kart reddedildi', { card: '4242 4242 4242 4242', password: 'gizli' })}>warn</Button>
      <Button size="sm" variant="danger" on:click={() => log.error(new Error('ödeme servisi yanıt vermedi'))}>error</Button>
    </Stack>
    <ol class="feed">{() => mem.entries().slice(0, 6).map((e) => <li>
      <Badge tone={e.level === 'error' ? 'danger' : e.level === 'warn' ? 'warning' : e.level === 'info' ? 'info' : 'neutral'}>{e.level}</Badge>
      <code>{e.scope}</code>
      <span>{e.msg} <span class="m-muted">{e.data ? JSON.stringify(e.data).slice(0, 80) : ''}</span></span>
    </li>)}</ol>
    <Toggle bind:value={$allow} label="Sunucuya gönderime izin var (warn ve üstü, 3'lü paket)" />
    <ul class="sent">{() => ($batches.length
      ? $batches.map((b) => <li>gönderildi: {b}</li>)
      : <li>{$allow ? '3 uyarı/hata biriktiğinde gönderilir.' : 'İzin kapalı: paketler atılır.'}</li>)}</ul>
    <ol class="events" aria-live="polite">{() => ($events.length
      ? $events.map((e) => <li><Badge tone="info">{e.topic}</Badge><span class="m-muted">{e.detail}</span></li>)
      : <li class="m-muted">Henüz olay yok: bir kayıt yaz.</li>)}</ol>
  </Stack>
}
`
const LOG_CSS = `.feed { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--m-space-1); min-block-size: 6rem; font-size: var(--m-text-sm); }
.feed li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-inline-size: 0; overflow-wrap: anywhere; }
.sent { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); }
${EVENTS_CSS}`

const PERF_TSX = `import { Badge, Button, Card, Field, Slider, Stack } from 'march/ui'
import { perf, type VitalName } from 'march/managers/perf'
import { onManager } from 'march/managers/channels'

interface Entry { topic: string; detail: string }
const show = (d: unknown) => { try { return d === undefined ? '' : JSON.stringify(d).slice(0, 70) } catch { return '…' } }
// the badge tone of a Web Vitals rating
const tone = (r: string): 'success' | 'danger' | 'warning' => (r === 'good' ? 'success' : r === 'poor' ? 'danger' : 'warning')
// keeps the main thread busy for ms (a long task, a slow interaction)
const block = (ms: number) => { const end = performance.now() + ms; while (performance.now() < end) { /* busy */ } }
const NAMES: [VitalName, string][] = [['lcp', 'LCP'], ['inp', 'INP'], ['cls', 'CLS'], ['fcp', 'FCP'], ['ttfb', 'TTFB']]

export function Performance() {
  const p = perf()
  let $n = 200000

  let $events: Entry[] = []
  onManager('*', (m) => { $events = [{ topic: m.topic, detail: show(m.detail) }, ...$events].slice(0, 5) })

  return <Stack gap={3}>
    <div class="vitals">{NAMES.map(([k, label]) => <div class="vital">
      <span class="m-muted">{label}</span>
      {() => { const v = p.vital(k); return v
        ? <><strong>{k === 'cls' ? v.value : v.value + ' ms'}</strong><Badge tone={tone(v.rating)}>{v.rating}</Badge></>
        : <span class="m-muted">{p.supported().length ? 'ölçülüyor…' : 'desteklenmiyor'}</span> }}
    </div>)}</div>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="danger" on:click={() => block(260)}>Ağır iş (260 ms, INP)</Button>
      <Button variant="secondary" on:click={() => p.time('sırala ' + $n, () => Array.from({ length: $n }, () => Math.random()).sort((a, b) => a - b))}>Ölç: sıralama</Button>
      <Button variant="ghost" on:click={() => { p.mark('demo:a'); block(30); p.mark('demo:b'); p.measure('işaret a→b', 'demo:a', 'demo:b') }}>İşaret a → b</Button>
      <Badge tone="neutral">uzun görev: {() => p.longTasks()}</Badge>
    </Stack>
    <ul class="measures">{() => p.measures().slice(0, 5).map((m) => <li><code>{m.name}</code> {m.duration} ms</li>)}</ul>
    <Card title="Seçenekler" subtitle="Performance">
      <Field label="Sıralanacak sayı"><Slider bind:value={$n} min={50000} max={1000000} step={50000} /></Field>
    </Card>
    <ol class="events" aria-live="polite">{() => ($events.length
      ? $events.map((e) => <li><Badge tone="info">{e.topic}</Badge><span class="m-muted">{e.detail}</span></li>)
      : <li class="m-muted">Henüz olay yok: bir ölçüm al.</li>)}</ol>
  </Stack>
}
`
const PERF_CSS = `.vitals { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); gap: var(--m-space-2); }
.vital { display: grid; gap: var(--m-space-1); justify-items: start; padding: var(--m-space-2) var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); }
.measures { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); min-block-size: 6rem; }
${EVENTS_CSS}`

const RATE_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Field, Slider, Stack, TextInput, toast } from 'march/ui'
import { rateLimit } from 'march/managers/rate'
import { onManager } from 'march/managers/channels'

interface Entry { topic: string; detail: string }
const show = (d: unknown) => { try { return d === undefined ? '' : JSON.stringify(d).slice(0, 70) } catch { return '…' } }

export function RateLimit() {
  const r = rateLimit()
  let $ms = 400
  let $keys = 0
  let $searches: string[] = []
  let $raw = 0
  let $throttled = 0
  // a clock for the live reset countdown
  let $now = 0
  const timer = setInterval(() => { $now++ }, 200)
  onCleanup(() => clearInterval(timer))

  // debounce: runs after the typing stops, at the latest every 2 s; a new delay makes a new debounced function
  const record = (q: string) => { $searches = ['“' + q + '”', ...$searches].slice(0, 4) }
  let search = r.debounce(record, $ms, { maxWait: 2000 })
  const setMs = (v: number) => { $ms = v; search.cancel(); search = r.debounce(record, v, { maxWait: 2000 }) }
  // throttle: at most one draw every 100 ms
  const move = r.throttle(() => { $throttled++ }, 100)
  // a sliding-window quota: 3 exports every 10 seconds
  const q = r.quota('export', { limit: 3, per: '10s' })

  let $events: Entry[] = []
  onManager('*', (m) => { $events = [{ topic: m.topic, detail: show(m.detail) }, ...$events].slice(0, 5) })

  return <Stack gap={3}>
    <Field label="Ara (her tuş bir çağrı)"><TextInput on:input={(e: Event) => { $keys++; search((e.target as HTMLInputElement).value) }} placeholder="Yazmaya başla…" /></Field>
    <p class="m-muted">{() => $keys + ' tuş → ' + ($searches.length ? 'son aramalar: ' + $searches.join(', ') : 'henüz arama yok') + (search.pending() ? ' · bekliyor…' : '')}</p>
    <div class="pad" on:pointermove={() => { $raw++; move() }}>Fareyi burada gezdir: {() => $raw + ' olay → ' + $throttled + ' çizim'}</div>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="primary" on:click={() => { if (q.take()) toast('Dışa aktarıldı'); else toast('Kota doldu: ' + Math.ceil(q.resetIn() / 1000) + ' sn sonra tekrar dene', { kind: 'warning' }) }}>Dışa aktar</Button>
      <Badge tone={() => (q.remaining() ? 'success' : 'danger')} dot>{() => { $now; return 'kalan ' + q.remaining() + '/3' + (q.remaining() < 3 ? ' · ' + Math.ceil(q.resetIn() / 1000) + ' sn' : '') }}</Badge>
      <Button variant="ghost" on:click={() => r.pause('export', 5000)}>429 geldi: 5 sn duraklat</Button>
    </Stack>
    <Card title="Seçenekler" subtitle="RateLimit">
      <Field label="Debounce süresi (ms)"><Slider value={$ms} onChange={setMs} min={100} max={1500} step={100} /></Field>
    </Card>
    <ol class="events" aria-live="polite">{() => ($events.length
      ? $events.map((e) => <li><Badge tone="info">{e.topic}</Badge><span class="m-muted">{e.detail}</span></li>)
      : <li class="m-muted">Henüz olay yok: dışa aktar.</li>)}</ol>
  </Stack>
}
`
const RATE_CSS = `.pad { display: grid; place-items: center; min-block-size: 6rem; padding: var(--m-space-3); border: 1px dashed var(--m-border); border-radius: var(--m-radius-3);
  color: var(--m-muted); text-align: center; touch-action: none; }
${EVENTS_CSS}`

export default function ManagersOps(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "flags": () => <CodePanel id="bayraklar" title="Özellik bayrakları" text={<p>Kademeli açılış kullanıcı kimliğinin karmasıyla yapılır (<code>bucket</code>): aynı kullanıcı hep aynı tarafta kalır. A/B varyantları, koşullar ve uzak değerler (<code>load</code>) yan yana; bu cihaza özel zorlama (<code>override</code>) yenilemeden sonra da kalır. <code>feature:</code> özniteliği öğeyi bayrağa göre gösterir, alttaki liste yöneticinin kanala yayınladığı olaylardır (<code>onManager</code>).</p>}>
      <div class="cp-tall"><ExampleIde label="Özellik bayrakları" files={[{ name: "FeatureFlags.tsx", code: FLAGS_TSX }, { name: "flags.css", code: FLAGS_CSS }]} /></div>
    </CodePanel>,
    "log": () => <CodePanel id="gunluk" title="Günlük" text={<p>Düzeyler (debug &lt; info &lt; warn &lt; error), taşıyıcılar (konsol, bellek, toplu beacon), alt kapsamlar (<code>child</code>) ve gizli alanların maskelenmesi (kart, parola). Gönderim izin kapısından geçer: izin yokken kayıt cihazdan çıkmaz; izin varken uyarı ve hatalar üçlü paketlerle gider.</p>}>
      <div class="cp-tall"><ExampleIde label="Günlük" files={[{ name: "Log.tsx", code: LOG_TSX }, { name: "log.css", code: LOG_CSS }]} /></div>
    </CodePanel>,
    "perf": () => <CodePanel id="performans" title="Performans" text={<p>Core Web Vitals tarayıcının PerformanceObserver'ından iyi / iyileştirilmeli / kötü sınıflarıyla gelir; ağır düğmeye basınca INP güncellenir. <code>mark</code>, <code>measure</code> ve <code>time</code> ölçümleri aynı zaman çizelgesine yazar, uzun görevler sayılır.</p>}>
      <div class="cp-tall"><ExampleIde label="Performans" files={[{ name: "Performance.tsx", code: PERF_TSX }, { name: "perf.css", code: PERF_CSS }]} /></div>
    </CodePanel>,
    "rate": () => <CodePanel id="hiz-siniri" title="Hız sınırı" text={<p><code>debounce</code> yazma durunca bir kez çalışır (en geç <code>maxWait</code>), <code>throttle</code> sık olayları seyreltir, <code>quota</code> anahtar başına kayan pencereli bir hak sayar. Bekleyen çağrı, kalan hak ve sıfırlanma süresi canlı; <code>pause</code> bir 429 yanıtında kotayı duraklatır.</p>}>
      <div class="cp-tall"><ExampleIde label="Hız sınırı" files={[{ name: "RateLimit.tsx", code: RATE_TSX }, { name: "rate.css", code: RATE_CSS }]} /></div>
    </CodePanel>,
  }
  return <Hub section="/managers-ops" topics={TOPICS} kicker="Temel › Yöneticiler" title="Bayrak, günlük, performans ve hız yöneticileri" lead="Özellik bayrakları, günlük, Web Vitals ve hız sınırı: her biri tek örnek, ilk kullanımda başlar, olaylarını kanala yayınlar." render={RENDER} params={props.params} />
}
