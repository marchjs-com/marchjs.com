// Managers: ViewportManager (live signal panel, when: props, container sizes), ConsentManager (banner, preferences,
// analytics off without consent, third-party placeholder), CommandManager (one command in palette, menu, toolbar, button),
// each in MarchIDE's example layout (the preview and the code that draws it). Every example runs in a frame of its own,
// so its manager is the frame's: the viewport is the preview's, the consent record and the command registry its own.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/managers.ts";
import { ComponentDemo } from "../component-demo.tsx";

const SIGNALS_TSX = `import { onCleanup } from "march"
import { Badge, Field, Segmented, Stack } from "march/ui"
import { viewport, configureViewport } from "march/managers/viewport"

const DEFAULT = { xs: 0, sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536 }
const TIGHT = { xs: 0, sm: 480, md: 600, lg: 900, xl: 1100, xxl: 1400 }

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>

// every ViewportManager signal, updating as the window, settings or connection change
function SignalPanel() {
  const vp = viewport()
  const rows: [string, () => unknown][] = [
    ['breakpoint()', () => <strong>{vp.breakpoint()}</strong>],
    ['width() × height()', () => vp.width() + ' × ' + vp.height()],
    ['mobile / tablet / desktop', () => (vp.mobile() ? 'mobile' : vp.tablet() ? 'tablet' : 'desktop')],
    ['dark()', () => yes(vp.dark())],
    ['reducedMotion()', () => yes(vp.reducedMotion())],
    ['reducedData()', () => yes(vp.reducedData())],
    ['highContrast()', () => yes(vp.highContrast())],
    ['touch() / pointer()', () => (vp.touch() ? 'dokunmatik' : 'dokunmatik değil') + ' · ' + vp.pointer()],
    ['hover()', () => yes(vp.hover())],
    ['online()', () => yes(vp.online())],
    ['visible()', () => yes(vp.visible())],
    ['orientation()', () => vp.orientation()],
    ['safeArea()', () => { const a = vp.safeArea(); return a.top + ' ' + a.right + ' ' + a.bottom + ' ' + a.left }],
  ]
  return <dl class="signals">{rows.map(([k, v]) => <div class="signal"><dt><code>{k}</code></dt><dd>{v}</dd></div>)}</dl>
}

export function ViewportSignals() {
  let $tight = 'default'
  // configureViewport(): everything bound to the viewport moves to the new breakpoints at once
  const pick = (v: string) => { $tight = v; configureViewport({ breakpoints: v === 'tight' ? TIGHT : DEFAULT }) }
  onCleanup(() => configureViewport({ breakpoints: DEFAULT }))
  return <Stack gap={3}>
    <Field label="Kırılma noktaları">
      <Segmented bind:value={$tight} onChange={pick} options={[{ value: 'default', label: 'Varsayılan (640/768/1024)' }, { value: 'tight', label: 'Sıkı (480/600/900)' }]} />
    </Field>
    <SignalPanel />
    {/* when: shows an element only while its signal holds */}
    <Stack direction="row" gap={2} wrap>
      <span when:mobile><Badge tone="info">when:mobile — telefondasın</Badge></span>
      <span when:tablet><Badge tone="info">when:tablet — tablet genişliği</Badge></span>
      <span when:desktop><Badge tone="info">when:desktop — geniş ekran</Badge></span>
      <span when:offline><Badge tone="warning">when:offline — bağlantı yok</Badge></span>
      <span when:reducedMotion><Badge tone="neutral">when:reducedMotion — hareket azaltıldı</Badge></span>
      <span when:dark><Badge tone="neutral">when:dark — karanlık tercih</Badge></span>
    </Stack>
  </Stack>
}
`
const SIGNALS_CSS = `.signals { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: var(--m-space-2); margin: 0; }
.signal { display: flex; justify-content: space-between; align-items: center; gap: var(--m-space-2); min-width: 0; padding: var(--m-space-2) var(--m-space-3);
  border: 1px solid var(--m-border); border-radius: var(--m-radius-2); background: var(--m-surface); }
.signal dt, .signal dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.signal dt code { font-size: var(--m-text-xs); }
`
const CONTAINER_TSX = `import { viewport } from "march/managers/viewport"

// a box the user can resize: its size class comes from container(), not from the window
export function ContainerBox() {
  const el = <div class="box"><p class="m-muted">Köşeden sürükleyip boyutlandır.</p></div> as HTMLElement
  const size = viewport().container(el, { xs: 0, sm: 280, md: 420, lg: 560 })
  // size.name() and size.width() are signals; the class is also written to data-m-bp for CSS
  el.appendChild(<p>Kutu: <strong>{size.name()}</strong> · {size.width()} px</p> as Node)
  return el
}
`
const CONTAINER_CSS = `.box { resize: horizontal; overflow: auto; inline-size: 100%; max-inline-size: 100%; min-inline-size: 10rem; padding: var(--m-space-3);
  border: 1px dashed var(--m-border-strong, var(--m-border)); border-radius: var(--m-radius-2); }
/* the box's own breakpoint, written by container() */
.box[data-m-bp="md"], .box[data-m-bp="lg"] { background: var(--m-surface-sunken, var(--m-surface)); }
`
const BANNER_TSX = `import { onCleanup } from "march"
import { Badge, Button, Field, Segmented, Stack, Toggle } from "march/ui"
import { settings } from "march/icons"
import { consent, configureConsent } from "march/managers/consent"
import { ConsentBanner, showConsentBanner, openConsentPreferences } from "march/managers/consent/ui"

export function ConsentBannerDemo() {
  // the record is versioned and dated; a new policy version asks again
  configureConsent({ storageKey: 'sc.consent.demo', version: '1', policyHref: null })
  onCleanup(() => configureConsent({ storageKey: 'm.consent', version: '1' }))
  let $version = '1'
  let $inline = false
  const setVersion = (v: string) => { $version = v; configureConsent({ version: v }) }
  const recordText = () => {
    const r = consent.record()
    return r ? r.method + ' · sürüm ' + r.version + ' · ' + new Date(r.date).toLocaleString() : 'karar yok'
  }
  return <Stack gap={3}>
    <Toggle bind:value={$inline} label="Banner'ı sayfanın içinde göster (kapalıysa sayfanın altında, en üst katmanda)" />
    <Field label="Politika sürümü">
      <Segmented bind:value={$version} onChange={setVersion} options={[{ value: '1', label: '1' }, { value: '2', label: '2 (yeniden sor)' }]} />
    </Field>
    {() => ($inline ? <ConsentBanner inline always /> : <ConsentBanner />)}
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" on:click={() => showConsentBanner()}>Banner'ı yeniden göster</Button>
      <Button icon={settings} on:click={() => openConsentPreferences()}>Tercihler</Button>
      <Button variant="ghost" on:click={() => consent.withdraw()}>Rızayı geri çek</Button>
    </Stack>
    <p class="m-muted">Politika sürümü {() => $version} · kayıt: {recordText}</p>
    <Stack direction="row" gap={2} wrap>
      {() => consent.categories().map((c) => <Badge tone={consent.has(c.id) ? 'success' : 'neutral'} dot>{c.id}</Badge>)}
    </Stack>
  </Stack>
}
`
const BANNER_CSS = `/* the banner and the preferences panel bring their own styles: this example needs none of its own */
`
const GATE_TSX = `import { Badge, Button, Stack } from "march/ui"
import { consent, configureConsent } from "march/managers/consent"

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>

export function AnalyticsGate() {
  configureConsent({ storageKey: 'sc.consent.gate', policyHref: null })
  let $log: string[] = []
  // gate(): without consent the wrapped function never runs (no network request)
  const send = consent.gate('analytics', (name: string) => { $log = ['gönderildi: ' + name, ...$log].slice(0, 5); return true })
  const track = (name: string) => { if (!send(name)) $log = ['engellendi (rıza yok): ' + name, ...$log].slice(0, 5) }
  const toggle = () => consent.save({ ...consent.choices(), analytics: !consent.has('analytics') })
  return <Stack gap={3}>
    <Stack direction="row" gap={2} align="center" wrap>
      <Button variant="primary" on:click={() => track('düğme tıklaması')}>Olay gönder</Button>
      {() => yes(consent.has('analytics'))}
      <span class="m-muted">analitik izni</span>
      <Button variant="ghost" on:click={toggle}>İzni aç/kapat</Button>
    </Stack>
    <ul class="log">{() => $log.map((l) => <li>{l}</li>)}</ul>
  </Stack>
}
`
const GATE_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); min-block-size: 6rem; }
`
const THIRD_TSX = `import { configureConsent } from "march/managers/consent"
import { ConsentGate } from "march/managers/consent/ui"

export function ThirdParty() {
  configureConsent({ storageKey: 'sc.consent.third', policyHref: null })
  // a placeholder until thirdParty is allowed; it can be allowed in place
  return <ConsentGate category="thirdParty">
    <div class="map"><strong>Harita yüklendi</strong><span class="m-muted">(örnek gömülü içerik)</span></div>
  </ConsentGate>
}
`
const THIRD_CSS = `.map { display: grid; place-items: center; gap: var(--m-space-1); min-block-size: 9rem; border-radius: var(--m-radius-3);
  background: linear-gradient(135deg, var(--m-cat-2, var(--m-info)) 0%, var(--m-cat-3, var(--m-success)) 100%); color: #fff; }
.map .m-muted { color: rgb(255 255 255 / .8); }
`
const COMMAND_TSX = `import { onCleanup } from "march"
import { Button, Field, Kbd, Menu, Slider, Stack, Toggle, openPalette } from "march/ui"
import { command as commandIcon, copy, download, refresh, trash } from "march/icons"
import { command } from "march/managers/command"
import { commandItems, CommandButton, CommandToolbar, bindCommandKeys } from "march/managers/command/ui"

// a wait that the command's AbortSignal can cancel
const wait = (ms: number, signal: AbortSignal) => new Promise<void>((res, rej) => {
  const id = setTimeout(res, ms)
  signal.addEventListener('abort', () => { clearTimeout(id); rej(Object.assign(new Error('iptal'), { name: 'AbortError' })) })
})

export function OneCommand() {
  let $dirty = true
  let $canDelete = true
  let $ms = 1200
  // one registration: the palette, the menu, the toolbar and the buttons all read it
  const save = command({ id: 'demo.save', title: 'Kaydet', icon: download, shortcut: 'mod+shift+s', group: 'Belge', when: () => $dirty,
    run: async ({ signal }) => { await wait($ms, signal); $dirty = false } })
  command({ id: 'demo.copy', title: 'Bağlantıyı kopyala', icon: copy, shortcut: 'mod+shift+c', group: 'Belge', run: () => 'kopyalandı' })
  command({ id: 'demo.refresh', title: 'Yenile', icon: refresh, shortcut: 'mod+shift+r', group: 'Belge', concurrency: 'restart', run: ({ signal }) => wait(800, signal) })
  command({ id: 'demo.delete', title: 'Sil', icon: trash, group: 'Belge', danger: true, can: () => $canDelete, run: () => { $dirty = true } })
  // the shortcuts, while this frame has the focus
  onCleanup(bindCommandKeys())
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Menu label="Belge" items={commandItems({ group: 'Belge' })} />
      <CommandToolbar label="Belge araçları" pick={{ group: 'Belge' }} />
      <Button variant="primary" icon={commandIcon} on:click={openPalette}>Palette aç</Button>
    </Stack>
    <Stack direction="row" gap={2} align="center" wrap>
      {/* command:id on a plain button: a click runs it, disabled and aria-busy follow the command */}
      <Button command:demo.save>Düz düğme: command:demo.save</Button>
      <CommandButton command="demo.save" variant="primary" />
      <Button variant="ghost" disabled={() => !save.busy()} on:click={() => save.cancel()}>İptal et</Button>
      <Kbd keys="mod+shift+s" />
    </Stack>
    <p class="m-muted">Değişiklik var: {() => ($dirty ? 'evet' : 'hayır')} · Kaydediliyor: {() => (save.busy() ? 'evet' : 'hayır')}</p>
    <div class="options">
      <Toggle bind:value={$dirty} label="Kaydedilmemiş değişiklik var (when)" />
      <Toggle bind:value={$canDelete} label="Silme yetkisi (can): kapalıyken Sil hiçbir yerde görünmez" />
      <Field label="Kaydetme süresi (ms)"><Slider bind:value={$ms} min={200} max={4000} step={100} /></Field>
    </div>
  </Stack>
}
`
const COMMAND_CSS = `.options { display: grid; gap: var(--m-space-3); padding: var(--m-space-3) var(--m-space-4); border: 1px solid var(--m-border); border-radius: var(--m-radius-3); background: var(--m-surface-2); }
`
const HISTORY_TSX = `import { Alert, Button, Stack } from "march/ui"
import { copy, refresh } from "march/icons"
import { command, commands, onCommandRun } from "march/managers/command"

export function ConflictsAndHistory() {
  let $history: string[] = []
  command({ id: 'demo.copy', title: 'Bağlantıyı kopyala', icon: copy, shortcut: 'mod+shift+c', group: 'Belge', run: () => 'kopyalandı' })
  command({ id: 'demo.refresh', title: 'Yenile', icon: refresh, shortcut: 'mod+shift+r', group: 'Belge', run: () => {} })
  // the same shortcut a second time: caught as soon as it is registered
  command({ id: 'demo.conflict', title: 'Çakışan kısayol', group: 'Deneme', shortcut: 'mod+shift+c', palette: false, run: () => {} })
  // the history hook, after every successful run: for undo and an audit log
  onCommandRun((r) => { $history = [new Date(r.at).toLocaleTimeString() + ' · ' + r.title, ...$history].slice(0, 5) })
  return <Stack gap={3}>
    {() => commands.conflicts().map((c) => <Alert tone="warning" title={'Çakışma: ' + c.shortcut}>{c.ids.join(' ve ')}</Alert>)}
    <Stack direction="row" gap={2} wrap>
      <Button icon={copy} on:click={() => commands.run('demo.copy')}>Bağlantıyı kopyala</Button>
      <Button icon={refresh} on:click={() => commands.run('demo.refresh')}>Yenile</Button>
    </Stack>
    <ul class="log">{() => ($history.length ? $history.map((l) => <li>{l}</li>) : <li class="m-muted">Henüz çalışan komut yok.</li>)}</ul>
  </Stack>
}
`
const HISTORY_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); color: var(--m-muted); font-size: var(--m-text-sm); min-block-size: 6rem; }
`

export default function Managers(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "viewport": () => <>
      <CodePanel id="sinyal-paneli" step={1} title="Viewport: canlı sinyal paneli" text={<p>Tek kaynak: her <code>matchMedia</code> ve pencere dinleyicisi <code>viewport()</code> içinde, ilk okunduğunda başlar. Örnek kendi çerçevesinde çalışır, bu yüzden genişlik ve kırılma noktası önizleme çerçevesinindir: pencereyi daralt, karanlık modu ya da hareketi azalt ayarını değiştir, ağı kes; değerler ve <code>when:</code> rozetleri anında güncellenir. <code>configureViewport()</code> ile kırılma noktaları değişince bağlı her gösterim yeni değerlere geçer.</p>}>
        <div class="cp-tall"><ExampleIde label="Viewport sinyalleri" files={[{ name: "ViewportSignals.tsx", code: SIGNALS_TSX }, { name: "signals.css", code: SIGNALS_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="kapsayici" step={2} title="Kapsayıcı kırılma noktaları" text={<p><code>container(el)</code>: boyut sınıfı pencereye değil kutunun kendisine göre hesaplanır ve <code>data-m-bp</code> özniteliğine de yazılır, CSS onu kullanabilir. Kutuyu köşesinden sürükleyip boyutlandır.</p>}>
        <ExampleIde label="Kapsayıcı kırılma noktaları" files={[{ name: "ContainerBox.tsx", code: CONTAINER_TSX }, { name: "box.css", code: CONTAINER_CSS }]} />
      </CodePanel>
    </>,
    "consent": () => <>
      <CodePanel id="banner" step={1} title="Rıza: banner ve tercihler" text={<p>Zorunlu, tercih, analitik, pazarlama ve üçüncü taraf kategorileri. Reddet ile Kabul et aynı ağırlıkta; ikisi de banner'ı kapatır. Banner en üst katmanda (toast) ya da sayfanın içinde durur; kayıt sürümlü ve tarihlidir, politika sürümü değişince yeniden sorulur.</p>}>
        <div class="cp-tall"><ExampleIde label="Rıza banner'ı" files={[{ name: "ConsentBannerDemo.tsx", code: BANNER_TSX }, { name: "banner.css", code: BANNER_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="analitik" step={2} title="Rıza yokken analitik kapalı" text={<p><code>consent.gate('analytics', gönder)</code>: rıza yoksa <code>gönder</code> hiç çalışmaz, ağ isteği olmaz. Log gönderimi ve üçüncü taraf kancaları da aynı kapıdan geçer; izni açıp kapatarak farkı gör.</p>}>
        <ExampleIde label="Rıza yokken analitik" files={[{ name: "AnalyticsGate.tsx", code: GATE_TSX }, { name: "log.css", code: GATE_CSS }]} />
      </CodePanel>
      <CodePanel id="ucuncu-taraf" step={3} title="Üçüncü taraf içerik" text={<p><code>ConsentGate</code>: izin verilene kadar yer tutucu gösterir, izin yerinde verilebilir. Kodda aynı işi <code>consent.whenGranted()</code> yapar: izin gelince yükler, rıza geri çekilince kaldırır.</p>}>
        <ExampleIde label="Üçüncü taraf içerik" files={[{ name: "ThirdParty.tsx", code: THIRD_TSX }, { name: "map.css", code: THIRD_CSS }]} />
      </CodePanel>
      <ComponentDemo folder="composite/consent-banner" title="ConsentBanner: seçenekler" desc="Karmaşık bileşen: şeridin metni ve üçüncü taraf yer tutucusu. Şerit sayfanın içinde ve her zaman görünür; bir seçim yine kapatır. Parçaları aşağıdaki satırda." />
    </>,
    "command": () => <>
      <CodePanel id="tek-kayit" step={1} title="Komut: tek kayıt, her yerde aynı" text={<p>Aynı komut paletteki satırda, menüde, araç çubuğunda ve düz bir düğmede görünür; meşgul durumu, kullanılabilirlik (<code>when</code>) ve yetki (<code>can</code>) hepsinde aynı. Kaydet çalışırken iptal edilebilir; kısayollar önizleme çerçevesi odaktayken çalışır.</p>}>
        <div class="cp-tall"><ExampleIde label="Tek komut" files={[{ name: "OneCommand.tsx", code: COMMAND_TSX }, { name: "command.css", code: COMMAND_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="cakisma-gecmis" step={2} title="Kısayol çakışması ve geçmiş" text={<p>Aynı kısayol iki komuta verilince kayıt anında yakalanır (<code>commands.conflicts()</code>). <code>onCommandRun</code> her başarılı çalışmadan sonra çağrılır: geri alma ve denetim kaydı için geçmiş kancası.</p>}>
        <ExampleIde label="Çakışma ve geçmiş" files={[{ name: "ConflictsAndHistory.tsx", code: HISTORY_TSX }, { name: "history.css", code: HISTORY_CSS }]} />
      </CodePanel>
    </>,
  }
  return <Hub section="/managers" topics={TOPICS} kicker="Temel" title="Yöneticiler" lead="Uygulama genelindeki hizmetler: tek örnek, ilk kullanımda başlar, tek yerden yapılandırılır ve kapatılır. Viewport ortamın tek sinyal kaynağı, Consent çerez ve KVKK/GDPR rızası, Command tek eylem kaydı." render={RENDER} params={props.params} />
}
