// Accessibility managers, live, each in MarchIDE's example layout (the preview and the code that draws it): LayerManager
// (stack, top, Escape order, scroll lock), FocusManager (trap / restore, focus-visible, roving tabindex), HotkeyManager
// (scopes, sequences, pause, list), AnnouncerManager (live regions), AccessibilityManager (user preferences, page audit)
// and ShortcutHintManager (hold Alt, "?" help). Keys and focus act inside the preview frame.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/managers-a11y.ts";

// ------------------------------------------------------------------ Layer
const LAYER_TSX = `import { signal } from "march"
import { Badge, Button, Card, Kbd, Stack, Toggle } from "march/ui"
import { layer, type LayerHandle } from "march/managers/layer"

type Kind = 'popover' | 'menu' | 'dialog' | 'toast'
const KIND_TR: Record<string, string> = { popover: 'açılır kutu', menu: 'menü', dialog: 'diyalog', drawer: 'çekmece', toast: 'bildirim', fx: 'efekt' }
const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>
// where a layer stands in the stack: on top, or its place from the bottom
const where = (l: LayerHandle | null) => (!l ? '' : l.isTop() ? 'en üstte' : 'sıra ' + (l.index() + 1))

export function LayerStack() {
  let $escape = true
  let $lock = false
  let n = 0
  const open = (kind: Kind) => {
    const id = ++n
    const ref = signal<LayerHandle | null>(null)
    const card = (<div class={'ly-card ly-' + kind} data-n={id % 5} role={kind === 'dialog' ? 'dialog' : 'group'} aria-label={KIND_TR[kind] + ' ' + id}>
      <strong>{KIND_TR[kind] + ' #' + id}</strong>
      <span class="muted">{() => where(ref())}</span>
      <Button size="sm" variant="ghost" on:click={() => ref.peek()?.close()}>Kapat</Button>
    </div>) as HTMLElement
    // the layer joins the portal stack; Escape closes only the top one; a dialog is modal and locks the page scroll
    const handle: LayerHandle = layer.open(kind, card, {
      label: kind + ' #' + id,
      ...($escape && kind !== 'toast' ? { onEscape: () => handle.close() } : {}),
      ...($lock ? { lockScroll: true } : {}),
    })
    ref.set(handle)
    if (kind === 'toast') setTimeout(() => handle.close(), 4000)
  }
  // layers drawn by other components have no label: the list shows only the ones that matter
  const shown = () => layer.stack().filter((l) => l.label !== null || l.kind !== 'fx')
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Button on:click={() => open('popover')}>Açılır kutu aç</Button>
      <Button on:click={() => open('menu')}>Menü aç</Button>
      <Button variant="primary" on:click={() => open('dialog')}>Diyalog aç (kip)</Button>
      <Button variant="secondary" on:click={() => open('toast')}>Bildirim aç</Button>
      <Button variant="ghost" disabled={() => !layer.top()} on:click={() => layer.escape()}>Esc gibi kapat</Button>
    </Stack>
    <ol class="stack" aria-label="Katman yığını (alttan üste)">
      {() => shown().map((l) => <li data-top={layer.top()?.el === l.el ? '' : null}>
        <code>{l.kind}</code> {l.label ?? '(başka bir bileşen)'} {l.modal ? <Badge tone="warning">kip</Badge> : null} {l.escapable ? <Kbd keys="escape" /> : null}
      </li>)}
      {() => (shown().length ? null : <li class="muted">Açık katman yok.</li>)}
    </ol>
    <Stack direction="row" gap={2} wrap align="center">
      <span>Kip katman açık:</span>{() => yes(layer.modal())}
      <span>Kaydırma kilidi:</span>{() => yes(layer.scrollLocked())}
    </Stack>
    <p class="muted">{() => 'Bundan sonra açılan katman: ' + ($escape ? 'Esc ile kapanır' : 'Esc ile kapanmaz (yalnız Kapat düğmesi)') + '; açılır kutu ve menü kaydırmayı ' + ($lock ? 'kilitler' : 'kilitlemez') + '.'}</p>
    <Card title="Seçenekler" subtitle="Layer">
      <Toggle bind:value={$escape} label="Esc ile kapanabilsin (onEscape)" />
      <Toggle bind:value={$lock} label="Açılır kutu ve menü de kaydırmayı kilitlesin (lockScroll)" />
    </Card>
  </Stack>
}
`
const LAYER_CSS = `.ly-card {
  position: absolute; inset-block-start: calc(4rem + var(--off, 0px)); inset-inline-start: calc(50% - 9rem + var(--off, 0px));
  inline-size: min(18rem, calc(100vw - 2rem)); display: grid; gap: var(--m-space-2); padding: var(--m-space-4);
  background: var(--m-surface); color: var(--m-text); border: 1px solid var(--m-border-strong); border-radius: var(--m-radius-3);
  box-shadow: var(--m-shadow-3);
}
.ly-card[data-n="1"] { --off: 1.5rem; } .ly-card[data-n="2"] { --off: 3rem; } .ly-card[data-n="3"] { --off: 4.5rem; } .ly-card[data-n="4"] { --off: 6rem; }
.ly-menu { border-color: var(--m-primary); }
.ly-dialog { border-color: var(--m-warning, var(--m-primary)); }
.ly-toast { inset-block-start: auto; inset-block-end: calc(1rem + var(--off, 0px)); inset-inline-start: auto; inset-inline-end: 1rem; }
@media (max-width: 480px) { .ly-card { inset-inline-start: 1rem; } }
.stack { margin: 0; padding-inline-start: var(--m-space-5); display: grid; gap: var(--m-space-1); min-block-size: 4rem; font-size: var(--m-text-sm); }
.stack li[data-top] { font-weight: 600; }
.muted { margin: 0; color: var(--m-muted); }
`

// ------------------------------------------------------------------ Focus
const TRAP_TSX = `import { onCleanup } from "march"
import { Button, Stack } from "march/ui"
import { focus } from "march/managers/focus"

// a short name for the focused element: its aria-label or its text
const label = (el: Element | null) => !el ? '—' : (el.getAttribute('aria-label') || el.textContent || el.tagName.toLowerCase()).trim().slice(0, 40)

export function FocusTrap() {
  let $trapped = false
  let release: (() => void) | null = null
  const box = (<div class="box" data-on={() => ($trapped ? '' : null)}>
    <p>{() => ($trapped ? 'Tab ve Shift+Tab bu kutudan çıkamaz; dışarı tıklasan bile odak geri gelir.' : 'Tuzak kapalı.')}</p>
    <Stack direction="row" gap={2} wrap>
      <Button size="sm">Birinci</Button>
      <Button size="sm">İkinci</Button>
      <Button size="sm" variant="primary" disabled={() => !$trapped} on:click={() => stop()}>Tuzaktan çık</Button>
    </Stack>
  </div>) as HTMLElement
  // trap() moves focus to the first focusable element inside; release() sends it back to the opener
  const start = () => { release = focus.trap(box); $trapped = true }
  // the opener is enabled again before focus returns to it
  const stop = () => { $trapped = false; queueMicrotask(() => { release?.(); release = null }) }
  onCleanup(() => release?.())
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap align="center">
      <Button variant="primary" disabled={() => $trapped} on:click={start}>Tuzağı başlat</Button>
      <span class="muted">Odakta: {() => label(focus.active())}</span>
    </Stack>
    {box}
  </Stack>
}
`
const TRAP_CSS = `.box { padding: var(--m-space-3); border: 2px dashed var(--m-border); border-radius: var(--m-radius-2); }
.box[data-on] { border-style: solid; border-color: var(--m-primary); background: var(--m-primary-soft); }
.box p { margin-block: 0 var(--m-space-2); }
.muted { color: var(--m-muted); }
`
const VISIBLE_TSX = `import { Badge, Button, Stack } from "march/ui"
import { focus } from "march/managers/focus"

export function FocusVisible() {
  // focus.visible() is true when the last input was the keyboard; <html data-m-focus-visible> is set with it
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap align="center">
      <span>Giriş:</span>
      <Badge tone={() => (focus.visible() ? 'info' : 'neutral')}>{() => (focus.visible() ? 'klavye' : 'işaretçi')}</Badge>
      <span class="muted">({() => focus.modality()})</span>
    </Stack>
    <Stack direction="row" gap={2} wrap>
      <Button size="sm">Birinci</Button>
      <Button size="sm">İkinci</Button>
    </Stack>
  </Stack>
}
`
const VISIBLE_CSS = `.muted { color: var(--m-muted); }
/* the focus ring only for keyboard users */
html[data-m-focus-visible] :focus { outline: 2px solid var(--m-focus); outline-offset: 2px; }
`
const ROVING_TSX = `import { Button, Stack } from "march/ui"
import { focus } from "march/managers/focus"

const TOOLS = ['Kalın', 'İtalik', 'Altı çizili', 'Üstü çizili', 'Kod']

export function RovingToolbar() {
  // focus:roving: the toolbar is one Tab stop; the arrow keys, Home and End move inside it (in RTL, left is "next")
  return <Stack gap={3}>
    <div class="toolbar" role="toolbar" aria-label="Biçim" focus:roving="horizontal">
      {TOOLS.map((t) => <Button size="sm">{t}</Button>)}
    </div>
    <p class="muted">Önce araç çubuğuna Tab ile gel, sonra ← → kullan; bir Tab daha araç çubuğundan çıkar.</p>
    <p class="muted">Odakta: {() => focus.active()?.textContent?.trim() || '—'}</p>
  </Stack>
}
`
const ROVING_CSS = `.toolbar { display: flex; flex-wrap: wrap; gap: var(--m-space-1); }
.toolbar button:focus-visible { outline: 2px solid var(--m-focus); outline-offset: 2px; }
.muted { margin: 0; color: var(--m-muted); }
`

// ------------------------------------------------------------------ Hotkey
const HOTKEY_TSX = `import { onCleanup } from "march"
import { Badge, Card, Kbd, Stack, TextInput, Toggle } from "march/ui"
import { hotkeys } from "march/managers/hotkey"

const yes = (v: boolean) => <Badge tone={v ? 'success' : 'neutral'} dot>{v ? 'evet' : 'hayır'}</Badge>

export function Hotkeys() {
  let $log: string[] = []
  let $editor = false
  let $exclusive = false
  let $paused = false
  let leave: (() => void) | null = null
  const log = (s: string) => { $log = [new Date().toLocaleTimeString() + ' · ' + s, ...$log].slice(0, 6) }
  // "g h" is a sequence: g, then h; the editor shortcuts work only inside the "editor" scope
  const unbind = [
    hotkeys.bind('shift+n', () => log('Yeni not (shift+n)'), { description: 'Yeni not', group: 'Vitrin' }),
    hotkeys.bind('g h', () => log('Ana sayfaya git (g h)'), { description: 'Ana sayfaya git (dizi)', group: 'Vitrin' }),
    hotkeys.bind('g d', () => log('Veri sayfasına git (g d)'), { description: 'Veri sayfasına git (dizi)', group: 'Vitrin' }),
    hotkeys.bind('mod+b', () => log('Kalın (yalnız düzenleyici kapsamında)'), { description: 'Kalın', group: 'Düzenleyici', scope: 'editor' }),
    hotkeys.bind('mod+i', () => log('İtalik (yalnız düzenleyici kapsamında)'), { description: 'İtalik', group: 'Düzenleyici', scope: 'editor' }),
  ]
  // enter the scope again whenever the options change; an exclusive scope silences the global shortcuts
  const setScope = () => {
    leave?.(); leave = null
    if ($editor) leave = hotkeys.enter('editor', { exclusive: $exclusive })
  }
  onCleanup(() => { leave?.(); hotkeys.resume(); for (const u of unbind) u() })
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap align="center">
      <span>Bekleyen:</span><Badge tone={() => (hotkeys.pending() ? 'info' : 'neutral')}>{() => hotkeys.pending() || '—'}</Badge>
      <span>Kapsamlar:</span><code>{() => hotkeys.scopes().join(' › ') || 'genel'}</code>
      <span>Duraklatıldı:</span>{() => yes(hotkeys.paused())}
    </Stack>
    <table class="keys">
      <thead><tr><th scope="col">Tuş</th><th scope="col">Ne yapar</th><th scope="col">Grup</th><th scope="col">Şimdi</th></tr></thead>
      <tbody>{() => hotkeys.list().map((k) => <tr data-off={k.active ? null : ''}>
        <td>{k.combo.split(' ').map((c) => <Kbd keys={c} />)}</td><td>{k.description}</td><td>{k.group ?? '—'}</td><td>{yes(k.active)}</td>
      </tr>)}</tbody>
    </table>
    <TextInput placeholder="Buraya yazarken kısayollar çalışmaz" aria-label="Deneme alanı" />
    <ul class="log">{() => ($log.length ? $log.map((l) => <li>{l}</li>) : <li class="muted">Shift+N, g h ya da g d dene.</li>)}</ul>
    <Card title="Seçenekler" subtitle="Hotkey">
      <Toggle bind:value={$editor} onChange={(v: boolean) => { $editor = v; setScope() }} label="Düzenleyici kapsamına gir" />
      {() => ($editor ? <Toggle bind:value={$exclusive} onChange={(v: boolean) => { $exclusive = v; setScope() }} label="Özel kapsam: genel kısayollar sussun" /> : null)}
      <Toggle bind:value={$paused} onChange={(v: boolean) => (v ? hotkeys.pause() : hotkeys.resume())} label="Tüm kısayolları duraklat" />
    </Card>
  </Stack>
}
`
const HOTKEY_CSS = `.keys { inline-size: 100%; border-collapse: collapse; font-size: var(--m-text-sm); }
.keys th, .keys td { text-align: start; padding-block: 4px; padding-inline: 0 var(--m-space-2); border-block-end: 1px solid var(--m-border-subtle); }
.keys td:first-child { white-space: nowrap; }
.keys tr[data-off] { opacity: .55; }
.log { margin: 0; padding-inline-start: var(--m-space-5); display: grid; gap: var(--m-space-1); font-size: var(--m-text-sm); }
.muted { color: var(--m-muted); }
`

// ------------------------------------------------------------------ Announcer
const ANNOUNCER_TSX = `import { effect } from "march"
import { Badge, Button, Field, Stack, TextInput } from "march/ui"
import { announce, announcer } from "march/managers/announcer"

const FRUITS = ['elma', 'armut', 'ayva', 'kiraz', 'vişne', 'çilek', 'kayısı', 'şeftali', 'erik', 'incir', 'nar', 'üzüm']

export function Announcer() {
  let $text = 'Kaydedildi'
  let $q = ''
  const hits = () => FRUITS.filter((f) => f.includes($q.toLocaleLowerCase('tr')))
  // the screen reader hears the result count while focus stays in the search field
  effect(() => { const n = hits().length; if ($q) announce(n + ' sonuç') })
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <TextInput bind:value={$text} aria-label="Duyuru metni" />
      <Button on:click={() => announce($text)}>Nazik duyur</Button>
      <Button variant="danger" on:click={() => announce($text, { politeness: 'assertive' })}>Acil duyur</Button>
    </Stack>
    <Field label="Ara (sonuç sayısı duyurulur)"><TextInput bind:value={$q} placeholder="ör. er" /></Field>
    <p class="muted">{() => hits().join(', ') || 'sonuç yok'}</p>
    <ul class="log" aria-label="Son duyurular">{() => (announcer.history().length
      ? announcer.history().map((a) => <li><Badge tone={a.politeness === 'assertive' ? 'danger' : 'info'}>{a.politeness === 'assertive' ? 'acil' : 'nazik'}</Badge> {a.text}</li>)
      : <li class="muted">Henüz duyuru yok.</li>)}</ul>
  </Stack>
}
`
const ANNOUNCER_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); display: grid; gap: var(--m-space-1); font-size: var(--m-text-sm); }
.muted { margin: 0; color: var(--m-muted); }
`

// ------------------------------------------------------------------ Accessibility
const PREFS_TSX = `import { Button, Stack } from "march/ui"
import { a11y, configureA11y } from "march/managers/accessibility"
import { AccessibilitySettings } from "march/managers/accessibility/ui"

// the preferences are saved in localStorage: this example keeps them under its own key
configureA11y({ storageKey: 'example.a11y' })

export function A11yPrefs() {
  // every change applies at once to the whole app (here: the preview), the motion engine included
  return <Stack gap={3}>
    <AccessibilitySettings />
    <Stack direction="row" gap={2}><Button variant="ghost" on:click={() => a11y.reset()}>Varsayılana dön</Button></Stack>
  </Stack>
}
`
const PREFS_CSS = `.m-a11y-settings { display: grid; gap: var(--m-space-3); }
`
const AUDIT_TSX = `import { Alert, Button, Stack, TextInput, openDialog } from "march/ui"
import { a11y, type A11yIssue } from "march/managers/accessibility"
import { announce } from "march/managers/announcer"

const RULE_TR: Record<string, string> = {
  'img-alt': 'Görselin alt metni yok', name: 'Denetimin erişilebilir adı yok', label: 'Form alanının etiketi yok',
  'duplicate-id': 'Yinelenen id', tabindex: 'Pozitif tabindex', 'heading-order': 'Başlık düzeyi atlandı', 'hidden-focus': 'aria-hidden içinde odaklanabilir öğe',
}
const alertCount = (n: number) => { void openDialog(() => <p>{n ? 'Bu sayfada ' + n + ' olası sorun bulundu.' : 'Bu sayfada sorun bulunamadı.'}</p>, { title: 'Sayfa denetimi', size: 'sm' }) }

export function PageAudit() {
  let $issues: A11yIssue[] = []
  let $ran = false
  // a sample with mistakes on purpose: skipped heading level, image without alt, nameless button, unlabelled field…
  const sample = (<div class="sample">
    <h4>Örnek kart</h4>
    <h6>Atlanan başlık düzeyi</h6>
    <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="40" height="40" />
    <Button size="sm"></Button>
    <TextInput placeholder="etiketsiz alan" />
    <a href="#sample" tabindex="2">tabindex 2</a>
    <span id="dup">a</span><span id="dup">b</span>
  </div>) as HTMLElement
  const run = () => {
    for (const i of $issues) i.el.removeAttribute('data-issue')
    $issues = a11y.audit(sample)
    for (const i of $issues) i.el.setAttribute('data-issue', '')
    $ran = true
    announce($issues.length + ' sorun bulundu')
  }
  const auditPage = () => {
    const n = a11y.audit(document.body).length
    announce('Bu sayfada ' + n + ' sorun')
    $issues = []; $ran = false
    alertCount(n)
  }
  return <Stack gap={3}>
    {sample}
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" on:click={run}>Örneği denetle</Button>
      <Button variant="ghost" on:click={auditPage}>Bu sayfayı denetle</Button>
    </Stack>
    {() => ($ran ? ($issues.length
      ? <ul class="log">{$issues.map((i) => <li><code>{i.rule}</code> {RULE_TR[i.rule] ?? i.message}</li>)}</ul>
      : <Alert tone="success">Sorun bulunamadı.</Alert>) : null)}
  </Stack>
}
`
const AUDIT_CSS = `.sample { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); padding: var(--m-space-3); border: 1px dashed var(--m-border); border-radius: var(--m-radius-2); }
.sample h4, .sample h6 { margin: 0; inline-size: 100%; }
.sample img { background: var(--m-surface-2); }
.sample [data-issue] { outline: 2px solid var(--m-danger); outline-offset: 2px; }
.log { margin: 0; padding-inline-start: var(--m-space-5); display: grid; gap: var(--m-space-1); font-size: var(--m-text-sm); }
`

// ------------------------------------------------------------------ ShortcutHint
const HINTS_TSX = `import { onCleanup } from "march"
import { Button, Kbd, Stack } from "march/ui"
import { hotkeys } from "march/managers/hotkey"
import { shortcutHints, disposeShortcutHints } from "march/managers/shortcut-hint"
import { ShortcutHints } from "march/managers/shortcut-hint/ui"

export function Hints() {
  let $log: string[] = []
  const say = (s: string) => { $log = [s, ...$log].slice(0, 4) }
  const unbind = [
    hotkeys.bind('shift+s', () => say('Paylaş (shift+s)'), { description: 'Paylaş', group: 'Vitrin' }),
    hotkeys.bind('shift+e', () => say('Dışa aktar (shift+e)'), { description: 'Dışa aktar', group: 'Vitrin' }),
  ]
  onCleanup(() => { disposeShortcutHints(); for (const u of unbind) u() })
  // <ShortcutHints /> once in the app: hold Alt for the badges (aria-keyshortcuts or data-hotkey), "?" for the list
  return <Stack gap={3}>
    <ShortcutHints />
    <Stack direction="row" gap={2} wrap>
      <Button data-hotkey="shift+s" aria-keyshortcuts="Shift+S" on:click={() => say('Paylaş (tık)')}>Paylaş</Button>
      <Button data-hotkey="shift+e" aria-keyshortcuts="Shift+E" on:click={() => say('Dışa aktar (tık)')}>Dışa aktar</Button>
      <Button data-hotkey="shift+n" aria-keyshortcuts="Shift+N">Yeni not</Button>
    </Stack>
    <Stack direction="row" gap={2} wrap align="center">
      <Button variant="secondary" on:click={() => (shortcutHints.visible() ? shortcutHints.hide() : shortcutHints.show())}>{() => (shortcutHints.visible() ? 'Rozetleri gizle' : 'Rozetleri göster')}</Button>
      <Button variant="primary" on:click={() => shortcutHints.openHelp()}>Kısayol listesi <Kbd keys="?" /></Button>
      <span class="muted"><Kbd keys="alt" /> basılı tut</span>
    </Stack>
    <ul class="log">{() => ($log.length ? $log.map((l) => <li>{l}</li>) : <li class="muted">Shift+S ya da Shift+E dene.</li>)}</ul>
  </Stack>
}
`
const HINTS_CSS = `.log { margin: 0; padding-inline-start: var(--m-space-5); display: grid; gap: var(--m-space-1); font-size: var(--m-text-sm); }
.muted { color: var(--m-muted); }
`

export default function ManagersA11y(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "layer": () => <CodePanel id="katman" title="Katman: yığın, en üstteki ve Esc sırası" text={<p>Açılan her katman <code>layer.open</code> ile portal yığınına girer; sonuncusu üsttedir ve Esc bir kerede yalnız en üstteki katmanı kapatır. Bildirim (toast) bandı her zaman üstte durur ama "en üstteki" sayılmaz ve Esc almaz; kip diyalog açıkken sayfa kaydırması kilitlenir. Esc'yi denemek için önce önizlemeye tıkla.</p>}>
      <div class="cp-tall"><ExampleIde label="Katman" files={[{ name: "LayerStack.tsx", code: LAYER_TSX }, { name: "layer.css", code: LAYER_CSS }]} /></div>
    </CodePanel>,
    "focus": () => <>
      <CodePanel id="odak-tuzagi" step={1} title="Odak tuzağı ve geri dönüş" text={<p><code>focus.trap(kutu)</code> odağı kutunun içinde döndürür: Tab ve Shift+Tab dışarı çıkamaz. Dönen <code>release()</code> çağrılınca odak tuzağı açan düğmeye döner; tuzaklar yığılır, en yenisi etkindir.</p>}>
        <ExampleIde label="Odak tuzağı" files={[{ name: "FocusTrap.tsx", code: TRAP_TSX }, { name: "trap.css", code: TRAP_CSS }]} />
      </CodePanel>
      <CodePanel id="focus-visible" step={2} title="Klavye mi fare mi: focus-visible" text={<p>Son giriş klavyeyse <code>focus.visible()</code> doğru olur ve <code>&lt;html data-m-focus-visible&gt;</code> yazılır; odak halkası yalnız klavye kullanıcısına gösterilir. Önizlemeye tıkla, Tab'a bas, sonra yeniden fareyle tıkla.</p>}>
        <ExampleIde label="focus-visible" files={[{ name: "FocusVisible.tsx", code: VISIBLE_TSX }, { name: "ring.css", code: VISIBLE_CSS }]} />
      </CodePanel>
      <CodePanel id="gezici-odak" step={3} title="Gezici odak (roving tabindex)" text={<p><code>focus:roving="horizontal"</code> araç çubuğunu tek bir Tab durağı yapar; içinde ok tuşları, Home ve End gezer. Sağdan sola düzende sol ok "sonraki" olur. Önce önizlemeye tıkla, sonra Tab ile araç çubuğuna gel.</p>}>
        <ExampleIde label="Gezici odak" files={[{ name: "RovingToolbar.tsx", code: ROVING_TSX }, { name: "toolbar.css", code: ROVING_CSS }]} />
      </CodePanel>
    </>,
    "hotkey": () => <CodePanel id="kisayol" title="Kısayol: kapsam, dizi ve duraklatma" text={<p><code>hotkeys.bind</code> ile bağlanan tuşlar uygulamanın her yerinde çalışır; "g" sonra "h" bir dizidir ve g basılınca bekleyen tuş gösterilir. <code>hotkeys.enter("editor")</code> düzenleyici kapsamını açar (Ctrl/⌘+B, +I), özel kapsam genel kısayolları susturur; bir alana yazarken ve kip bir katman açıkken kısayollar çalışmaz. Kısayolları denemek için önce önizlemeye tıkla.</p>}>
      <div class="cp-tall"><ExampleIde label="Kısayol" files={[{ name: "Hotkeys.tsx", code: HOTKEY_TSX }, { name: "keys.css", code: HOTKEY_CSS }]} /></div>
    </CodePanel>,
    "announcer": () => <CodePanel id="duyurucu" title="Duyurucu: ekran okuyucuya canlı bildirim" text={<p><code>announce</code> odak yerinden oynamadan ekran okuyucuya bir şey söyletir: "Kaydedildi", "3 sonuç", "Bağlantı koptu". Nazik (polite) okuyucunun sözünü bitirmesini bekler, acil (assertive) araya girer; aynı metin art arda da okunur ve <code>announcer.history()</code> son duyuruları tutar.</p>}>
      <ExampleIde label="Duyurucu" files={[{ name: "Announcer.tsx", code: ANNOUNCER_TSX }, { name: "log.css", code: ANNOUNCER_CSS }]} />
    </CodePanel>,
    "accessibility": () => <>
      <CodePanel id="tercihler" step={1} title="Erişilebilirlik tercihleri: tüm uygulamada" text={<p><code>&lt;AccessibilitySettings /&gt;</code> hareket (sistem / azalt / tam; hareket motoru buna uyar), yazı boyutu, yüksek karşıtlık, bağlantı altı çizgisi, WCAG metin aralığı ve belirgin odak halkası seçeneklerini sunar. Seçimler bu cihazda saklanır ve hemen bütün uygulamaya (burada önizlemeye) uygulanır; örnek kendi anahtarını (<code>configureA11y</code>) kullanır, sitenin tercihlerine dokunmaz.</p>}>
        <div class="cp-tall"><ExampleIde label="Erişilebilirlik tercihleri" files={[{ name: "A11yPrefs.tsx", code: PREFS_TSX }, { name: "prefs.css", code: PREFS_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="sayfa-denetimi" step={2} title="Sayfa denetimi" text={<p><code>a11y.audit(kök)</code> alt metni olmayan görseli, adsız düğmeyi, etiketsiz alanı, yinelenen id'yi, pozitif tabindex'i, atlanan başlık düzeyini ve aria-hidden içindeki odaklanabilir öğeyi bulur. Örnekteki bulgular kırmızıyla işaretlenir; "Bu sayfayı denetle" önizlemenin tamamını tarar.</p>}>
        <ExampleIde label="Sayfa denetimi" files={[{ name: "PageAudit.tsx", code: AUDIT_TSX }, { name: "audit.css", code: AUDIT_CSS }]} />
      </CodePanel>
    </>,
    "shortcut-hints": () => <CodePanel id="kisayol-ipuclari" title="Kısayol ipuçları" text={<p>Uygulamaya bir kez konan <code>&lt;ShortcutHints /&gt;</code> ile Alt tuşunu yarım saniye basılı tutunca kısayolu olan her öğenin yanında rozet çıkar (<code>aria-keyshortcuts</code> ya da <code>data-hotkey</code>). ? tuşu bütün kısayolların gruplu listesini açar; o an çalışmayanlar soluk görünür. Önce önizlemeye tıkla.</p>}>
      <ExampleIde label="Kısayol ipuçları" files={[{ name: "Hints.tsx", code: HINTS_TSX }, { name: "hints.css", code: HINTS_CSS }]} />
    </CodePanel>,
  }
  return <Hub section="/managers-a11y" topics={TOPICS} kicker="Temel › Yöneticiler" title="Erişilebilirlik yöneticileri" lead="Katman, odak, kısayol, duyurucu, erişilebilirlik tercihleri ve kısayol ipuçları: tek örnek, ilk kullanımda başlar, tek yerden yapılandırılır. Hepsi klavye ve ekran okuyucu ile çalışır." render={RENDER} params={props.params} />
}
