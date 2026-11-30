// /language: the March language on one page. Each section explains one idea and shows it in MarchIDE's "example" layout
// (the preview and the code, the code being what the preview builds and draws; it can be edited). The old topic pages
// (/language/todos, /pipes, /sx-class, /common-props, /extensions) open this page at their section.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import "./language.css";

const TODOS_TSX = `import { For, If, Else } from "march"
import { Button, Card, Checkbox, Segmented, Stack, TextInput } from "march/ui"

interface Todo { id: number; text: string; done: boolean }

export function TodoList() {
  let $todos: Todo[] = [
    { id: 1, text: "Temayı seç", done: true },
    { id: 2, text: "Tabloyu kaydır", done: false },
  ]
  let $draft = ""
  let $filter = "hepsi"
  // derived values: computed again when what they read changes
  const $left = $todos.filter((t) => !t.done).length
  const $shown = $filter === "hepsi" ? $todos : $todos.filter((t) => t.done === ($filter === "bitti"))
  let nextId = 3

  const add = () => {
    const text = $draft.trim()
    if (!text) return
    $todos = [...$todos, { id: nextId++, text, done: false }]
    $draft = ""
  }
  const toggle = (id: number) => { $todos = $todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }

  return <Card title="Yapılacaklar">
    <Stack gap={3}>
      <form on:submit|prevent={add}>
        <Stack direction="row" gap={2}>
          <TextInput bind:value={$draft} placeholder="Yeni iş ekle ve Enter" aria-label="Yeni iş" />
          <Button type="submit" variant="primary">Ekle</Button>
        </Stack>
      </form>
      <Segmented bind:value={$filter} aria-label="Süzgeç"
        options={[{ value: "hepsi", label: "Hepsi" }, { value: "açık", label: "Açık" }, { value: "bitti", label: "Bitti" }]} />
      <For each={$shown} key="id">{(t: () => Todo) =>
        <Checkbox value={t().done} onChange={() => toggle(t().id)} label={t().text} class:done={t().done} />}
      </For>
      <If when={$left > 0}>{$left} iş kaldı<Else>Hepsi bitti</Else></If>
    </Stack>
  </Card>
}
`
const TODOS_CSS = `.done { opacity: .55; text-decoration: line-through; }
`

const PIPES_TSX = `import { Stack, TextInput, Field, KeyValue } from "march/ui"

export function Pipes() {
  let $price = 1499.9
  const when = Date.now() - 3 * 3600_000
  const name = "zeynep kaya"
  return <Stack gap={3}>
    <Field label="Fiyat"><TextInput bind:value={$price} inputmode="decimal" /></Field>
    <KeyValue items={[
      { label: 'money("TRY")', value: <strong>{$price | money("TRY")}</strong> },
      { label: "relative", value: <strong>{when | relative}</strong> },
      { label: "title", value: <strong>{name | title}</strong> },
      { label: "compact", value: <strong>{2410000 | compact}</strong> },
      { label: "bytes", value: <strong>{48256 | bytes}</strong> },
    ]} />
  </Stack>
}
`

const SX_TSX = `import { Stack, Toggle } from "march/ui"

export function SxAndClass() {
  let $hot = false
  return <Stack gap={3}>
    <Toggle bind:value={$hot} label="Vurgula (class:hot)" />
    <div sx={{ cols: 3, gap: 2 }}>
      <div class="box" class:hot={$hot} sx={{ p: 3, radius: 2 }}>p: 3, radius: 2</div>
      <div class="box" class:hot={$hot} sx={{ p: 3, radius: 3, shadow: 2 }}>radius: 3, shadow: 2</div>
      <div class="box" class:hot={$hot} sx={{ p: 3, radius: 4, shadow: 3 }}>radius: 4, shadow: 3</div>
    </div>
  </Stack>
}
`
const SX_CSS = `.box { background: var(--m-surface); border: 1px solid var(--m-border); font-size: var(--m-text-sm); transition: all .2s; }
.box.hot { border-color: var(--m-primary); background: var(--m-primary-soft); transform: scale(1.03); }
`

const COMMON_TSX = `import { Badge, Button, Card, Segmented, Stack, Toggle } from "march/ui"

export function CommonProps() {
  let $color = "brand-blue"
  let $theme = "night"
  let $rtl = false
  let $can = "yes"
  const access = () => ($can === "yes" ? true : $can === "hide" ? false : { allow: false, else: "disable" as const })
  return <Stack gap={3}>
    <Segmented bind:value={$color} aria-label="Renk" options={[
      { value: "brand-blue", label: "mavi" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-purple", label: "mor" }]} />
    <Segmented bind:value={$theme} aria-label="Tema" options={[
      { value: "night", label: "Gece" }, { value: "cream", label: "Krem" }, { value: "", label: "sayfanınki" }]} />
    <Segmented bind:value={$can} aria-label="Yetki" options={[
      { value: "yes", label: "yetki var" }, { value: "hide", label: "yok: gizle" }, { value: "disable", label: "yok: devre dışı" }]} />
    <Toggle bind:value={$rtl} label="Sağdan sola" />
    <Card title="Üye kartı" m:color={$color} m:theme={$theme || null} m:dir={$rtl ? "rtl" : null} m:lang={$rtl ? "ar" : null}>
      <Stack direction="row" gap={2}>
        <Button variant="primary" m:tip="Bağlantıyı panoya kopyalar">Kopyala</Button>
        <Button variant="secondary" m:can={access()} m:test="delete">Sil</Button>
        <Badge tone="info" m:tip="m:tip her öğede çalışır">Rozet</Badge>
      </Stack>
    </Card>
  </Stack>
}
`

const PARTS_TSX = `import { Badge, Button, Card, Segmented, Stack } from "march/ui"

function MemberCard(props: { title: string; parts?: Record<string, Record<string, unknown>> }) {
  return <Card title={props.title} m:parts={props.parts ?? {}}>
    <Stack gap={2}>
      <Stack direction="row" gap={2}><Badge tone="info">Etkin</Badge><Badge tone="info">Yönetici</Badge></Stack>
      <Stack direction="row" gap={2}><Button>Mesaj gönder</Button><Button>Profil</Button></Stack>
    </Stack>
  </Card>
}

export function Parts() {
  let $tone = "success"
  return <Stack gap={3}>
    <Segmented bind:value={$tone} aria-label="Rozet tonu" options={[
      { value: "success", label: "başarı" }, { value: "warn", label: "uyarı" }, { value: "danger", label: "tehlike" }]} />
    <div sx={{ cols: 2, gap: 3 }}>
      <MemberCard title="m:parts ile" parts={{ Badge: { tone: $tone }, Button: { size: "sm", variant: "secondary" } }} />
      <MemberCard title="m:parts olmadan" />
    </div>
  </Stack>
}
`

const NOSELECT_TSX = `import { Card, Stack, TextInput, Toggle } from "march/ui"

export function NoSelect() {
  let $locked = true
  let $text = "Girdiye yazılan yazı seçilebilir"
  return <Stack gap={3}>
    <Toggle bind:value={$locked} label="Seçimi kapat (m:no-select)" />
    <Card title="Kupon" m:no-select={$locked || null}>
      <Stack gap={2}>
        <span>Bu yazıyı seçmeyi dene: kapalıyken seçilemez.</span>
        <TextInput bind:value={$text} aria-label="Örnek girdi" />
        <span>Kod: <code m:no-select={false}>HADI2026</code> (her zaman seçilebilir)</span>
      </Stack>
    </Card>
  </Stack>
}
`

const TRACK_TSX = `import { signal, defineExtension, Extensions, type ExtensionPropsOf } from "march"
import { Button, Stack, Toggle } from "march/ui"

const events = signal<string[]>([])
// a new prop for any component, without a wrapper: setup runs once the component is drawn, with its root elements
const track = defineExtension<{ track: string }>({
  name: "track",
  props: { track: { type: "string", doc: "Event sent on click" } },
  setup({ props, roots, onCleanup }) {
    const send = () => events.update((l) => [...l.slice(-3), "olay: " + props.track])
    for (const el of roots()) { el.addEventListener("click", send); onCleanup(() => el.removeEventListener("click", send)) }
  },
})
declare module "march" { interface ExtensionProps extends ExtensionPropsOf<typeof track> {} }

export function Tracking() {
  let $on = true
  return <Stack gap={3}>
    <Toggle bind:value={$on} label="İzleme askısı açık" />
    {() => <Extensions use={$on ? [[Button, track]] : []}>
      <Stack direction="row" gap={2}>
        <Button variant="primary" track="save">Kaydet</Button>
        <Button track="share" m:extend={false}>Paylaş (dışarıda)</Button>
        <Button track="print">Yazdır</Button>
      </Stack>
    </Extensions>}
    <ol>{() => events().map((e) => <li>{e}</li>)}</ol>
  </Stack>
}
`

const CONFIRM_TSX = `import { signal, defineExtension, Extensions } from "march"
import { Button, Stack, confirm } from "march/ui"

const log = signal<string[]>([])
// an interceptor: wraps onClick; next() runs the button's own handler, not calling it stops the click
const askFirst = defineExtension({
  name: "confirm-danger",
  target: Button,
  on: { onClick: (next, e, p) => (p as { variant?: string }).variant === "danger"
    ? confirm({ title: "Emin misin?", message: "Bu adım bir askıdan geliyor.", danger: true }).then((ok) => { if (ok) next(e) })
    : next(e) },
})

export function ConfirmDanger() {
  return <Stack gap={3}>
    <Extensions use={[askFirst]}>
      <Stack direction="row" gap={2}>
        <Button variant="danger" onClick={() => log.update((l) => [...l, "hesap silindi"])}>Hesabı sil</Button>
        <Button variant="secondary" onClick={() => log.update((l) => [...l, "dışa aktarıldı"])}>Dışa aktar</Button>
      </Stack>
    </Extensions>
    <ol>{() => log().map((x) => <li>{x}</li>)}</ol>
  </Stack>
}
`

/** The old topic pages and the sections they open at. */
const OLD: Record<string, string> = { "todos": "sinyaller", "pipes": "borular", "sx-class": "sx-class", "common-props": "ortak-proplar", "extensions": "askilar" }

export default function Language(props: { params?: { rest?: string } }) {
  const at = OLD[(props.params?.rest ?? "").split("/")[0] ?? ""]
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  return <div class="sc-page">
    <header class="lg-hero">
      <span class="lg-kicker">Temel</span>
      <h1 class="lg-title">March dili</h1>
      <p class="lg-lead">JSX ve birkaç küçük derleyici kolaylığı. <code>$</code> ile başlayan değişkenler sinyaldir, onlardan hesaplanan <code>const</code>'lar türetilmiş değerdir; bileşen bir kez çalışır ve yalnız değişen düğüm güncellenir. Derleyicinin çıktısı düz JavaScript'tir: <code>eval</code> yok, <code>innerHTML</code> yok. Her örnek bir MarchIDE'dir: kodu değiştir, önizleme hemen değişir.</p>
    </header>

    <CodePanel id="sinyaller" step={1} title="Sinyaller ve türetilmiş değerler" text={<>
      <p><code>let $todos = […]</code> bir sinyal oluşturur; <code>$todos = […]</code> ona yeni değer verir. <code>const $left = …</code> türetilmiş bir değerdir: okuduğu sinyaller değişince yeniden hesaplanır. <code>bind:value</code> bir girdiyi sinyale iki yönlü bağlar, <code>on:submit|prevent</code> formun varsayılan gönderimini durdurur.</p>
      <p><code>&lt;For each key&gt;</code> listeyi anahtarla çizer: bir iş eklenince ya da değişince yalnız o satır güncellenir. <code>&lt;If&gt;</code> / <code>&lt;Else&gt;</code> koşula göre çizer, <code>class:done</code> bir sınıfı koşula göre açıp kapatır.</p>
    </>}>
      <ExampleIde label="Yapılacaklar" files={[{ name: "TodoList.tsx", code: TODOS_TSX }, { name: "todo.css", code: TODOS_CSS }]} />
    </CodePanel>

    <CodePanel id="borular" step={2} title="Borular: dile duyarlı biçimleme" text={<>
      <p><code>{"{değer | boru(arg)}"}</code> bir değeri gösterirken biçimler: para, göreli zaman, büyük harf, kısa sayı, bayt. Borular Intl üzerine kuruludur ve sayfanın diline uyar. Değer bir sinyalse biçim de canlıdır: fiyatı değiştir, para biçimi hemen değişir.</p>
    </>}>
      <ExampleIde label="Borular" files={[{ name: "Pipes.tsx", code: PIPES_TSX }]} />
    </CodePanel>

    <CodePanel id="sx-class" step={3} title="sx ve class:" text={<>
      <p><code>sx</code> tasarım tokenlarının kısa yazımıdır: <code>{"sx={{ p: 3, radius: 2 }}"}</code> derlemede <code>m-p-3 m-radius-2</code> sınıflarına döner, satır içi stil üretmez (CSP ile uyumlu). <code>class:hot={"{$hot}"}</code> sınıfı sinyale göre ekler ya da kaldırır.</p>
    </>}>
      <ExampleIde label="sx ve class" files={[{ name: "SxAndClass.tsx", code: SX_TSX }, { name: "box.css", code: SX_CSS }]} />
    </CodePanel>

    <CodePanel id="ortak-proplar" step={4} title="Ortak prop'lar: m:" text={<>
      <p><code>m:</code> ile başlayan prop'lar her yerel öğede ve her bileşende aynı işi yapar; bileşeni yazanın ayrıca bir prop açması gerekmez. <code>m:color</code> alt ağacın rengini, <code>m:theme</code> başka bir temayı, <code>m:dir</code> ve <code>m:lang</code> yazım yönünü ve dilini verir. <code>m:tip</code> sarmalayıcısız ipucu, <code>m:can</code> yetkisi olmayana gizleme ya da devre dışı gösterme, <code>m:test</code> testler için sabit bir tutamak (<code>data-testid</code>) bırakır.</p>
    </>}>
      <ExampleIde label="Ortak prop'lar" files={[{ name: "CommonProps.tsx", code: COMMON_TSX }]} />
    </CodePanel>

    <CodePanel id="parcalar" step={5} title="m:parts: içerideki bileşenlere özellik" text={<>
      <p><code>m:parts</code>, bir bileşenin içinde çizilen bileşenlere türlerine göre özellik verir. Anahtarlar bileşen adlarıdır; verilen değer içerideki bileşenin kendi değerini ezer, en yakın kapsam kazanır ve değer canlı kalır. İki kart aynı kodla yazıldı; soldakinin rozetleri ve düğmeleri dışarıdan değişiyor.</p>
    </>}>
      <ExampleIde label="m:parts" files={[{ name: "Parts.tsx", code: PARTS_TSX }]} />
    </CodePanel>

    <CodePanel id="secim" step={6} title="m:no-select: seçimi kapatmak" text={<>
      <p>Açıkken öğe ve içindeki her şey fareyle seçilemez; girdilere yazılan metin seçilebilir kalır. İçeride <code>m:no-select={"{false}"}</code> o parçada seçimi geri açar.</p>
    </>}>
      <ExampleIde label="m:no-select" files={[{ name: "NoSelect.tsx", code: NOSELECT_TSX }]} />
    </CodePanel>

    <CodePanel id="askilar" step={7} title="Askılar: bileşene yeni bir özellik" text={<>
      <p><code>defineExtension</code> bir bileşene sarmalayıcı yazmadan yeni bir prop ekler. <code>setup</code> bileşen çizildikten sonra kök öğelerle bir kez çalışır ve bileşenle birlikte temizlenir. <code>&lt;Extensions use&gt;</code> askıyı yalnız içindekilere uygular (bütün uygulama için <code>extend</code>); <code>m:extend={"{false}"}</code> bir örneği dışarıda bırakır.</p>
    </>}>
      <ExampleIde label="Askılar" files={[{ name: "Tracking.tsx", code: TRACK_TSX }]} />
    </CodePanel>

    <CodePanel id="araya-giren" step={8} title="Araya giriciler: davranışı değiştirmek" text={<>
      <p>Bir askı geri çağrıları da sarabilir: <code>on.onClick</code> düğmenin kendi işleyicisini <code>next</code> olarak alır; çağırırsa tıklama sürer, çağırmazsa durur. Düğmenin koduna dokunmadan tehlikeli eylemlerden önce bir onay adımı.</p>
    </>}>
      <ExampleIde label="Araya giriciler" files={[{ name: "ConfirmDanger.tsx", code: CONFIRM_TSX }]} />
    </CodePanel>
  </div>
}
