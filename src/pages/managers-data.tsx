// Data managers: Clipboard, Undo (on the command registry), DirtyState, Storage, Cache and Config (FeatureFlag, Log,
// Performance and RateLimit are on managers-ops.tsx), each in MarchIDE's example layout (the preview and the code that
// drives the real manager). Every example ends with a feed of the events the managers publish on their channel.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/managers-data.ts";

// The channel feed every example ends with (pasted into each one, so each stays a complete module of its own)
const CHANNEL = `
// every event the managers publish ('clipboard:copy', 'undo:push'…), newest first: one onManager('*') listener
interface Ev { topic: string; detail: string }
function Channel() {
  let $log: Ev[] = []
  onManager('*', (m) => {
    let d = ''
    try { d = m.detail === undefined ? '' : JSON.stringify(m.detail) } catch { d = '…' }
    $log = [{ topic: m.topic, detail: d.length > 60 ? d.slice(0, 60) + '…' : d }, ...$log].slice(0, 5)
  })
  return <ol class="events" aria-live="polite" aria-label="Kanal trafiği">
    {() => ($log.length ? $log.map((e) => <li><Badge tone="info">{e.topic}</Badge><span>{e.detail}</span></li>) : <li>Henüz olay yok: örneği kullan.</li>)}
  </ol>
}
`
const EVENTS_CSS = `/* the channel feed */
.events { display: grid; gap: var(--m-space-1); margin: 0; padding: var(--m-space-3) 0 0; border-block-start: 1px solid var(--m-border); list-style: none; color: var(--m-muted); font-size: var(--m-text-sm); }
.events li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-inline-size: 0; overflow-wrap: anywhere; }
`
const LOG_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); }
.note { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
`

const CLIPBOARD_TSX = `import { Badge, Button, Field, Stack, TextInput } from 'march/ui'
import { clipboard } from 'march/managers/clipboard'
import { onManager } from 'march/managers/channels'

export function CopyPaste() {
  const c = clipboard()
  let $text = 'https://march.example/davet/7Q4K'
  let $pasted = 'Buraya yapıştır (Ctrl+V).'
  // the paste target: any focusable element; onPaste gives one paste's text, HTML and files
  const area = <div class="paste" tabindex="0" role="textbox" aria-label="Yapıştırma alanı">{() => $pasted}</div> as HTMLElement
  c.onPaste(area, (p) => {
    $pasted = p.files.length
      ? p.files.length + ' dosya: ' + p.files.map((f) => f.name).join(', ')
      : p.text.length + ' karakter' + (p.html ? ' (HTML de var)' : '') + ': ' + p.text.slice(0, 80)
  })
  return <Stack gap={3}>
    <Field label="Metin"><TextInput bind:value={$text} /></Field>
    <Stack direction="row" gap={2} align="center" wrap>
      {/* copy:text copies on click; copied() stays true for a moment after a copy */}
      <Button variant="primary" copy:text={() => $text}>{() => (c.copied() ? 'Kopyalandı ✓' : 'Kopyala (copy:text)')}</Button>
      {/* text and HTML together: a rich editor pastes the link, a plain field the text */}
      <Button variant="secondary" on:click={() => c.copy({ text: $text, html: '<a href="' + $text + '">' + $text + '</a>' })}>Bağlantı olarak kopyala</Button>
      <Badge tone={c.supported() ? 'success' : 'warning'} dot>{c.supported() ? 'Clipboard API' : 'yedek yol'}</Badge>
    </Stack>
    {area}
    <ul class="log">{() => (c.history().length ? c.history().map((e) => <li><code>{e.kind}</code> {e.text}</li>) : <li>Geçmiş boş.</li>)}</ul>
    <Channel />
  </Stack>
}
${CHANNEL}`
const CLIPBOARD_CSS = `.paste { padding: var(--m-space-3); border: 1px dashed var(--m-border); border-radius: var(--m-radius-2); color: var(--m-muted); overflow-wrap: anywhere; }
.paste:focus-visible { outline: 2px solid var(--m-primary); outline-offset: 2px; }
${LOG_CSS}${EVENTS_CSS}`

const UNDO_TSX = `import { Badge, Button, Field, Kbd, Stack, TextInput } from 'march/ui'
import { undoStack, undoCommands, disposeUndo } from 'march/managers/undo'
import { command } from 'march/managers/command'
import { CommandButton, bindCommandKeys } from 'march/managers/command/ui'
import { onManager } from 'march/managers/channels'

export function UndoRedo() {
  disposeUndo() // a fresh history each time the example runs
  const u = undoStack()
  undoCommands('Düzen') // edit.undo (mod+z) and edit.redo (mod+shift+z)
  bindCommandKeys()
  let $items: string[] = ['Elma', 'Armut']
  let $title = 'Alışveriş listesi'
  let next = 1
  // a command whose run() returns { undo, redo } enters the history by itself, labelled with what it did
  const add = command({ id: 'demo.list.add', title: 'Öğe ekle', group: 'Düzen',
    run: () => {
      const name = 'Öğe ' + next++
      $items = [...$items, name]
      return { label: 'Ekle: ' + name, undo: () => { $items = $items.filter((x) => x !== name) }, redo: () => { $items = [...$items, name] } }
    } })
  // run(label, do, undo): does it now and remembers how to take it back
  const remove = (name: string) => {
    const at = $items.indexOf(name)
    u.run('Sil: ' + name, () => { $items = $items.filter((x) => x !== name) }, () => { const l = [...$items]; l.splice(at, 0, name); $items = l })
  }
  // a transaction: three pushes, one step back
  const addThree = () => u.transaction('3 öğe ekle', () => {
    for (let i = 0; i < 3; i++) {
      const name = 'Toplu ' + next++
      u.run(name, () => { $items = [...$items, name] }, () => { $items = $items.filter((x) => x !== name) })
    }
  })
  // the same key ('title') merges the steps of one typing run into one
  const rename = (v: string) => { const before = $title; u.run('Başlığı yaz', () => { $title = v }, () => { $title = before }, 'title') }
  return <Stack gap={3}>
    <Field label="Başlık (yazarken adımlar birleşir)"><TextInput value={() => $title} on:input={(e: Event) => rename((e.target as HTMLInputElement).value)} /></Field>
    <ul class="items">{() => $items.map((x) => <li><span>{x}</span><Button size="sm" variant="ghost" on:click={() => remove(x)}>Sil</Button></li>)}</ul>
    <Stack direction="row" gap={2} align="center" wrap>
      <CommandButton command="demo.list.add" variant="secondary" />
      <Button variant="secondary" on:click={addThree}>3 öğe ekle (tek adım)</Button>
      <CommandButton command="edit.undo" />
      <CommandButton command="edit.redo" />
      <Kbd keys="mod+z" /><Kbd keys="mod+shift+z" />
    </Stack>
    <div class="cols">
      <div><strong>Geri alınabilir</strong><ol class="log">{() => u.past().map((l) => <li>{l}</li>)}</ol></div>
      <div><strong>Yinelenebilir</strong><ol class="log">{() => u.future().map((l) => <li>{l}</li>)}</ol></div>
    </div>
    <p class="note">{() => $items.length + ' öğe · ' + (add.busy() ? 'çalışıyor' : 'hazır')}</p>
    <Channel />
  </Stack>
}
${CHANNEL}`
const UNDO_CSS = `.items { display: grid; gap: var(--m-space-1); margin: 0; padding: 0; list-style: none; }
.items li { display: flex; justify-content: space-between; align-items: center; gap: var(--m-space-2); padding-inline-start: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--m-space-3); }
${LOG_CSS}${EVENTS_CSS}`

const DIRTY_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Stack, Toggle, toast } from 'march/ui'
import { undoStack, undoCommands, disposeUndo } from 'march/managers/undo'
import { dirtyState, configureDirty } from 'march/managers/dirty'
import { CommandButton, bindCommandKeys } from 'march/managers/command/ui'
import { onManager } from 'march/managers/channels'

export function UnsavedChanges() {
  disposeUndo()
  const u = undoStack()
  undoCommands('Düzen')
  bindCommandKeys()
  let $items: string[] = ['Elma', 'Armut']
  let $form = false
  let $leave = ''
  let next = 1
  const add = () => { const name = 'Öğe ' + next++; u.run('Ekle: ' + name, () => { $items = [...$items, name] }, () => { $items = $items.filter((x) => x !== name) }) }

  // while anything is dirty, closing the tab or leaving through the router asks first
  configureDirty({ guardRoutes: true, warnOnUnload: true })
  onCleanup(() => configureDirty({}))
  const d = dirtyState()
  // the list is dirty while the undo history is away from its saved point; saving marks that point
  d.track('doc', () => !u.atSaved(), 'Liste', () => u.markSaved())
  // the settings form is a source of its own
  d.track('form', () => $form, 'Ayarlar formu', () => { $form = false })
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>{() => (d.any() ? d.list().map((e) => <Badge tone="warning" dot>{e.label}</Badge>) : <Badge tone="success" dot>Her şey kaydedildi</Badge>)}</Stack>
    <p class="note">Liste: {() => $items.join(', ')}</p>
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" on:click={add}>Öğe ekle</Button>
      <CommandButton command="edit.undo" />
    </Stack>
    <Toggle bind:value={$form} label="Ayarlar formunda değişiklik var" />
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" disabled={() => !d.any()} on:click={async () => { const n = await d.saveAll(); toast(n + ' kaynak kaydedildi') }}>Hepsini kaydet</Button>
      <Button variant="secondary" on:click={async () => { $leave = (await d.confirmLeave()) ? 'Ayrılmaya izin verildi' : 'Sayfada kalındı' }}>Ayrılmayı dene</Button>
    </Stack>
    <p class="note">{() => $leave || 'Kirliyken sayfayı yenilemeyi ya da başka sayfaya gitmeyi dene.'}</p>
    <Channel />
  </Stack>
}
${CHANNEL}`
const DIRTY_CSS = `${LOG_CSS}${EVENTS_CSS}`

const STORAGE_TSX = `import { Alert, Badge, Button, Field, Segmented, Stack, TextInput } from 'march/ui'
import { storage, persisted, configureStorage } from 'march/managers/storage'
import { onManager } from 'march/managers/channels'

type Area = 'local' | 'session' | 'idb' | 'memory'
interface Row { key: string; value: string }
// every key of this example starts with 'example.data.': the page's own keys stay untouched
const PREFIX = 'example.data.'

export function StorageAreas() {
  configureStorage({ prefix: PREFIX, version: 1, migrations: {} })
  const s = storage()
  let $area: Area = 'local'
  let $key = 'not'
  let $value = 'Merhaba'
  let $rows: Row[] = []
  let $migrated = ''
  // one async API for every area: keys(), get(), set(), remove()
  const refresh = async () => {
    const a = s.area($area)
    const keys = await a.keys()
    $rows = await Promise.all(keys.map(async (k) => ({ key: k, value: JSON.stringify(await a.get(k)) })))
  }
  // a signal kept in localStorage and synced with the other tabs
  const visits = persisted('visits', 0)
  visits.update((n) => n + 1)
  // data written by version 1 is lifted to version 3 through each migration step on its first read
  const migrate = async () => {
    localStorage.setItem(PREFIX + 'prefs', JSON.stringify({ v: 1, d: { theme: 'dark' } }))
    configureStorage({ prefix: PREFIX, version: 3, migrations: {
      2: (v) => ({ ...v, density: 'comfortable' }),
      3: (v) => ({ theme: v.theme, density: v.density, fontScale: 1 }),
    } })
    const after = storage().local.getSync('prefs')
    $migrated = 'v1 {"theme":"dark"} → v3 ' + JSON.stringify(after) + ' · kayıtta v' + JSON.parse(localStorage.getItem(PREFIX + 'prefs') ?? '{}').v
    configureStorage({ prefix: PREFIX, version: 1, migrations: {} })
  }
  void refresh()
  return <Stack gap={3}>
    <Segmented bind:value={$area} onChange={() => void refresh()} options={[{ value: 'local', label: 'local' }, { value: 'session', label: 'session' }, { value: 'idb', label: 'IndexedDB' }, { value: 'memory', label: 'bellek' }]} />
    <div class="cols">
      <Field label="Anahtar"><TextInput bind:value={$key} /></Field>
      <Field label="Değer"><TextInput bind:value={$value} /></Field>
    </div>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="primary" on:click={async () => { await s.area($area).set($key, $value); await refresh() }}>Kaydet</Button>
      <Button variant="secondary" on:click={async () => { await s.area($area).set($key, $value, { ttl: '5s' }); await refresh() }}>5 sn süreli kaydet</Button>
      <Button variant="ghost" on:click={async () => { await s.area($area).remove($key); await refresh() }}>Sil</Button>
      <Button variant="ghost" on:click={() => void refresh()}>Yenile</Button>
      {/* a blocked or full store does not throw: the area keeps its values in memory */}
      <Badge tone={() => (s.persistent($area) ? 'success' : 'neutral')} dot>{() => (s.persistent($area) ? 'kalıcı' : 'bellekte')}</Badge>
    </Stack>
    <ul class="log">{() => ($rows.length ? $rows.map((r) => <li><code>{r.key}</code> = {r.value}</li>) : <li>Bu alanda kayıt yok.</li>)}</ul>
    <p class="note">Bu örneği açma sayın (persisted, başka sekmede de artar): <strong>{() => visits()}</strong></p>
    <Stack direction="row" gap={2}><Button variant="secondary" on:click={migrate}>Eski (v1) veriyi v3'e taşı</Button></Stack>
    {() => ($migrated ? <Alert tone="success" title="Taşındı">{$migrated}</Alert> : null)}
    <Channel />
  </Stack>
}
${CHANNEL}`
const STORAGE_CSS = `.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--m-space-3); }
${LOG_CSS}${EVENTS_CSS}`

const CACHE_TSX = `import { onCleanup } from 'march'
import { Badge, Button, Card, Field, Segmented, Slider, Stack, Toggle } from 'march/ui'
import { appCache, configureCache } from 'march/managers/cache'
import { onManager } from 'march/managers/channels'

export function RatesCache() {
  let $ttl = 4000
  let $swr = true
  let $max = 5
  let $result = ''
  let $id = 1
  configureCache({ maxEntries: $max, ttl: $ttl })
  // a clock for the freshness bars
  let $now = Date.now()
  const tick = setInterval(() => { $now = Date.now() }, 250)
  onCleanup(() => clearInterval(tick))
  // wrap(key, load, options): the cached value while fresh, otherwise load() (calls at the same time share one load)
  const fetchRates = async (id: number) => {
    const t0 = performance.now()
    let loaded = false
    const v = await appCache().wrap('rates:' + id, async () => {
      loaded = true
      await new Promise((r) => setTimeout(r, 700))
      return { id, usd: (30 + Math.random()).toFixed(3), at: new Date().toLocaleTimeString() }
    }, { ttl: $ttl, swr: $swr, tags: ['rates'] })
    $result = (loaded ? 'yüklendi' : 'önbellekten') + ' · ' + Math.round(performance.now() - t0) + ' ms · ' + JSON.stringify(v)
  }
  const setMax = (v: number) => { $max = v; configureCache({ maxEntries: v, ttl: $ttl }) }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <Segmented bind:value={$id} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: '#' + n }))} />
      <Button variant="primary" on:click={() => fetchRates($id)}>Getir</Button>
      <Button variant="secondary" on:click={() => { void fetchRates($id); void fetchRates($id); void fetchRates($id) }}>3 kez aynı anda</Button>
      <Button variant="ghost" on:click={() => appCache().invalidate('rates')}>Geçersiz kıl</Button>
    </Stack>
    <p class="mono">{() => $result || 'Bir kayıt getir: ilki 700 ms sürer, sonrakiler önbellekten gelir.'}</p>
    <p class="note">{() => { const s = appCache().stats(); return 'isabet ' + s.hits + ' · ıska ' + s.misses + ' · yazma ' + s.sets + ' · atılan ' + s.evictions + ' · boyut ' + s.size + '/' + $max }}</p>
    <ul class="entries">{() => { $now; return appCache().entries().filter((e) => e.key.startsWith('rates:')).map((e) =>
      <li class={e.stale ? 'stale' : ''}>
        <code>{e.key}</code>
        <span class="bar"><span style={{ 'inline-size': Math.max(0, 100 - (e.age / Math.max(1, e.ttl)) * 100) + '%' }} /></span>
        <span>{e.stale ? 'bayat' : Math.max(0, Math.ceil((e.ttl - e.age) / 1000)) + ' sn'}</span>
      </li>) }}</ul>
    <Card title="Seçenekler" subtitle="Cache">
      <Field label="Tazelik (ms)"><Slider bind:value={$ttl} min={1000} max={15000} step={1000} /></Field>
      <Field label="En çok kayıt (LRU)"><Slider value={$max} onChange={setMax} min={2} max={6} step={1} /></Field>
      <Toggle bind:value={$swr} label="Bayatken eskiyi hemen göster, arkada yenile (swr)" />
    </Card>
    <Channel />
  </Stack>
}
${CHANNEL}`
const CACHE_CSS = `.mono { margin: 0; font-family: var(--m-font-mono, monospace); font-size: var(--m-text-sm); overflow-wrap: anywhere; }
.entries { display: grid; gap: var(--m-space-1); margin: 0; padding: 0; list-style: none; font-size: var(--m-text-sm); }
.entries li { display: grid; grid-template-columns: 5rem 1fr 3.5rem; align-items: center; gap: var(--m-space-2); }
.entries li.stale { color: var(--m-muted); }
/* how much of its freshness an entry has left */
.bar { block-size: .5rem; border-radius: 999px; background: var(--m-surface-sunken, var(--m-border)); overflow: hidden; }
.bar > span { display: block; block-size: 100%; background: var(--m-primary); transition: inline-size .25s linear; }
${LOG_CSS}${EVENTS_CSS}`

const CONFIG_TSX = `import { onCleanup } from 'march'
import { Alert, Badge, Button, Segmented, Stack } from 'march/ui'
import { appConfig, configureAppConfig } from 'march/managers/config'
import { onManager } from 'march/managers/channels'

interface Upload { maxMb: number }
// the badge tone of each layer a value can come from
const SOURCE = { default: 'neutral', env: 'info', remote: 'success', override: 'warning' } as const

export function ConfigLayers() {
  // layers: defaults < environment < remote < runtime overrides
  configureAppConfig({
    defaults: { api: { baseUrl: '/api', timeout: 30000 }, ui: { density: 'comfortable', accentBar: false }, upload: { maxMb: 10 } },
    env: { api: { baseUrl: 'https://staging.example/api' } },
    validate: (c) => ((c.upload as Upload).maxMb > 50 ? ['upload.maxMb en çok 50 olabilir'] : []),
  })
  onCleanup(() => configureAppConfig({ defaults: {}, env: null, validate: null }))
  const c = appConfig()
  let $loading = false
  // the remote layer: any function that returns (or resolves to) a config tree
  const load = async () => {
    $loading = true
    try { await c.load(() => new Promise((r) => setTimeout(() => r({ ui: { accentBar: true }, upload: { maxMb: 25 } }), 500))) }
    finally { $loading = false }
  }
  return <Stack gap={3}>
    <div class={() => 'sample ' + c.get('ui.density') + (c.get('ui.accentBar') ? ' bar' : '')}>
      <strong>Örnek kart</strong><span class="note">yoğunluk: {() => c.get('ui.density')} · yükleme sınırı {() => c.get('upload.maxMb')} MB</span>
    </div>
    <Stack direction="row" gap={2} align="center" wrap>
      <Segmented value={() => c.get('ui.density')} onChange={(v: string) => c.set('ui.density', v)} options={[{ value: 'compact', label: 'Sıkı' }, { value: 'comfortable', label: 'Rahat' }, { value: 'spacious', label: 'Geniş' }]} />
      <Button variant="secondary" disabled={() => $loading} on:click={load}>{() => ($loading ? 'Yükleniyor…' : 'Uzak yapılandırmayı yükle')}</Button>
      <Button variant="ghost" on:click={() => c.set('upload.maxMb', 80)}>Geçersiz değer yaz</Button>
      <Button variant="ghost" on:click={() => c.reset()}>Geçersiz kılmaları sıfırla</Button>
    </Stack>
    {() => c.errors().map((e) => <Alert tone="danger" title="Yapılandırma hatası">{e}</Alert>)}
    {/* every value and the layer it comes from */}
    <dl class="values">{() => c.paths().map((p) =>
      <div class="value"><dt><code>{p}</code></dt><dd>{String(c.get(p))} <Badge tone={SOURCE[c.source(p) ?? 'default']}>{c.source(p)}</Badge></dd></div>)}
    </dl>
    <Channel />
  </Stack>
}
${CHANNEL}`
const CONFIG_CSS = `.sample { display: grid; gap: var(--m-space-1); border: 1px solid var(--m-border); border-radius: var(--m-radius-3); }
.sample.compact { padding: var(--m-space-1) var(--m-space-2); }
.sample.comfortable { padding: var(--m-space-3) var(--m-space-4); }
.sample.spacious { padding: var(--m-space-6); }
.sample.bar { border-inline-start: 4px solid var(--m-primary); }
.values { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: var(--m-space-2); margin: 0; }
.value { display: flex; justify-content: space-between; align-items: center; gap: var(--m-space-2); min-inline-size: 0; padding: var(--m-space-2) var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-surface); }
.value dt, .value dd { margin: 0; min-inline-size: 0; overflow-wrap: anywhere; }
.value dt code { font-size: var(--m-text-xs); }
${LOG_CSS}${EVENTS_CSS}`

export default function ManagersData(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "clipboard": () => <CodePanel id="pano" title="Pano" text={<p><code>copy()</code> metin, zengin (HTML) ve dosya kopyalar; async Clipboard API yoksa gizli bir textarea ile yine kopyalar. <code>copy:text</code> tıklayınca kopyalar, <code>copied()</code> geri bildirim için kısa süre true olur, son kopyalar <code>history()</code> içinde; <code>onPaste</code> yapıştırılan metni, HTML'i ve dosyaları verir. Altta yöneticilerin kanala yayınladığı olaylar akar.</p>}>
      <div class="cp-tall"><ExampleIde label="Pano" files={[{ name: "CopyPaste.tsx", code: CLIPBOARD_TSX }, { name: "clipboard.css", code: CLIPBOARD_CSS }]} /></div>
    </CodePanel>,
    "undo": () => <>
      <CodePanel id="geri-al" step={1} title="Geri al / yinele" text={<p><code>run()</code> içinden <code>{"{ undo, redo }"}</code> döndüren bir komut geçmişe kendiliğinden girer; <code>undoStack().run(etiket, yap, geriAl)</code> işi hemen yapar ve nasıl geri alınacağını saklar. Ctrl+Z / Ctrl+Shift+Z, palet ve düğmeler aynı <code>edit.undo</code> / <code>edit.redo</code> komutlarıdır; aynı anahtarlı yazma adımları birleşir, <code>transaction</code> tek adımdır.</p>}>
        <div class="cp-tall"><ExampleIde label="Geri al / yinele" files={[{ name: "UndoRedo.tsx", code: UNDO_TSX }, { name: "undo.css", code: UNDO_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="kaydedilmemis" step={2} title="Kaydedilmemiş değişiklik" text={<p><code>dirtyState().track()</code> bir kaynağı kirli sayan koşulu ve kaydetme işini kaydeder: liste, geri alma geçmişinin kayıt noktasından ayrılınca kirli olur, ayar formu ayrı bir kaynaktır. Kirliyken sekmeyi kapatmak ya da yönlendiriciyle başka sayfaya geçmek onay ister; <code>saveAll()</code> hepsini kaydeder.</p>}>
        <div class="cp-tall"><ExampleIde label="Kaydedilmemiş değişiklik" files={[{ name: "UnsavedChanges.tsx", code: DIRTY_TSX }, { name: "dirty.css", code: DIRTY_CSS }]} /></div>
      </CodePanel>
    </>,
    "storage": () => <CodePanel id="depolama" title="Depolama" text={<p>local, session, bellek ve IndexedDB aynı async API ile; ön ek, süre (<code>ttl</code>) ve sürüm zarfı. Engelli ya da dolu depoda hata atmaz, değeri bellekte tutar; <code>migrations</code> eski sürümdeki veriyi ilk okumada adım adım taşır. <code>persisted()</code> sekmeler arası eşitlenen bir sinyaldir.</p>}>
      <div class="cp-tall"><ExampleIde label="Depolama" files={[{ name: "StorageAreas.tsx", code: STORAGE_TSX }, { name: "storage.css", code: STORAGE_CSS }]} /></div>
    </CodePanel>,
    "cache": () => <CodePanel id="onbellek" title="Önbellek" text={<p><code>appCache().wrap()</code> tazeyken saklanan değeri verir, değilse yükler; aynı anda gelen istekler tek yüklemede birleşir. Tazelik (TTL), en çok kayıt (LRU), etiketle geçersiz kılma ve bayatken eskiyi gösterip arkada yenileme (<code>swr</code>) seçeneklerle değişir; sayaçlar ve kayıtların kalan tazeliği canlı görünür.</p>}>
      <div class="cp-tall"><ExampleIde label="Önbellek" files={[{ name: "RatesCache.tsx", code: CACHE_TSX }, { name: "cache.css", code: CACHE_CSS }]} /></div>
    </CodePanel>,
    "config": () => <CodePanel id="yapilandirma" title="Yapılandırma" text={<p>Katmanlar: varsayılan &lt; ortam &lt; uzak &lt; çalışma anı. <code>source()</code> her değerin hangi katmandan geldiğini söyler, <code>validate</code> geçersiz değeri <code>errors()</code> ile bildirir; bir değişiklik o değeri okuyan her yeri günceller.</p>}>
      <div class="cp-tall"><ExampleIde label="Yapılandırma" files={[{ name: "ConfigLayers.tsx", code: CONFIG_TSX }, { name: "config.css", code: CONFIG_CSS }]} /></div>
    </CodePanel>,
  }
  return <Hub section="/managers-data" topics={TOPICS} kicker="Temel › Yöneticiler" title="Veri ve durum yöneticileri" lead="Pano, geri alma, kaydedilmemiş değişiklik, depolama, önbellek ve yapılandırma: her biri tek örnek, ilk kullanımda başlar, olaylarını kanala yayınlar." render={RENDER} params={props.params} />
}
