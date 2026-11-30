// Page transitions: the router and the motion engine as one, each idea in MarchIDE's example layout (the preview and the
// code that draws it). Every example makes a router of its own (the preview gives it its own address list), turns
// pageTransitions on and draws <Router />: a transition per route (meta.transition), RTL mirroring the slide, a tile moving
// from the grid to its page (shared element), the same record in a modal, and the global speed / "Stop all".
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

const ROUTES_TSX = `import { effect, onCleanup } from "march"
import { createRouter, Router, back } from "march/router"
import { pageTransitions } from "march/motion"
import { Badge, Button, Card, Stack, Toggle } from "march/ui"

// one tab = one route; each route carries its own transition in meta.transition
interface Tab { href: string; type: string; label: string; text: string }
const TABS: Tab[] = [
  { href: '/', type: 'fade', label: 'Solma', text: 'Eski sayfa solar, yenisi belirir. Rota tanımı: meta: { transition: "fade" }.' },
  { href: '/slide', type: 'slide', label: 'Kayma', text: 'Yeni sayfa satırın sonundan gelir; geri gidince ters yönden. Sağdan sola yazımda yön aynalanır.' },
  { href: '/scale', type: 'scale', label: 'Ölçek', text: 'Yeni sayfa hafifçe büyüyerek yerine oturur; geri gidince küçülerek.' },
]

// the page a tab's route shows
const page = (t: Tab) => () => <Card class="page" title={t.label}>
  <p>{t.text}</p>
  <Badge tone="info">{'Geçiş: ' + t.type}</Badge>
</Card>

export function RouteTransitions() {
  createRouter({ routes: {
    '/': { component: page(TABS[0]!), meta: { transition: 'fade' } },
    '/slide': { component: page(TABS[1]!), meta: { transition: 'slide' } },
    '/scale': { component: page(TABS[2]!), meta: { transition: { type: 'scale', duration: 320 } } },
  } })
  // page transitions on ("fade" for a route without its own), off again when the example goes
  onCleanup(pageTransitions({ type: 'fade' }))
  // the slide reads the document's direction: right to left mirrors it
  let $rtl = false
  effect(() => { document.documentElement.setAttribute('dir', $rtl ? 'rtl' : 'ltr') })
  onCleanup(() => document.documentElement.setAttribute('dir', 'ltr'))
  return <Stack gap={3}>
    <nav class="tabs" aria-label="Geçiş türleri">
      {TABS.map((t) => <Button href={t.href} exact size="sm">{t.label}</Button>)}
      <Button size="sm" variant="ghost" on:click={() => back()}>Geri</Button>
      <Toggle bind:value={$rtl}>Sağdan sola (RTL)</Toggle>
    </nav>
    <Router />
  </Stack>
}
`
const ROUTES_CSS = `.tabs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); }
.page { min-block-size: 8rem; }
`

const SHARED_TSX = `import { onCleanup } from "march"
import { createRouter, Router, Outlet, Link, back } from "march/router"
import { pageTransitions } from "march/motion"
import { Button, Dialog, Stack } from "march/ui"

interface Tile { id: string; name: string; tone: number }
const TILES: Tile[] = ['Elmas', 'Akçe', 'Sohbet', 'Etkinlik', 'Canlı', 'Oyun'].map((name, i) => ({ id: String(i + 1), name, tone: i + 1 }))

// the grid: every tile has a data-m-shared name; its page has an element with the same name, so the tile travels there
function Grid() {
  return <ul class="grid">
    {TILES.map((t) => <li>
      <Link href={'/tile/' + t.id} class="link" aria-label={t.name}>
        <span class={'tile c' + t.tone} data-m-shared={'tile-' + t.id}>{t.name}</span>
      </Link>
      <Button href={'/tile/' + t.id} modal variant="ghost" size="sm">Pencerede aç</Button>
    </li>)}
  </ul>
}

// one tile's page: as a page (Back goes to the grid) or in the modal (close given: previous / next swap the modal's page)
interface TileProps { params: { id: string }; close?: () => void }
function TilePage(props: TileProps) {
  const i = TILES.findIndex((x) => x.id === props.params.id)
  const t = TILES[i]
  if (!t) return <p>Kare yok.</p>
  const prev = TILES[(i + TILES.length - 1) % TILES.length]!
  const next = TILES[(i + 1) % TILES.length]!
  const modal = !!props.close
  return <div class={modal ? 'detail in-modal' : 'detail'}>
    <div class={'big c' + t.tone} data-m-shared={'tile-' + t.id}>{t.name}</div>
    <p>{modal ? 'Önceki ve sonraki kare pencerenin içini geçişle değiştirir.' : 'Kare ızgaradaki yerinden buraya taşındı. Geri dönünce yerine geri gider.'}</p>
    <Stack direction="row" gap={2} wrap>
      <Button href={'/tile/' + prev.id} modal={modal} replace={modal} size="sm">{'← ' + prev.name}</Button>
      <Button href={'/tile/' + next.id} modal={modal} replace={modal} size="sm">{next.name + ' →'}</Button>
      {modal ? <Button size="sm" variant="ghost" on:click={props.close}>Kapat</Button> : <Button size="sm" variant="ghost" on:click={() => back()}>Geri</Button>}
    </Stack>
  </div>
}

export function SharedElement() {
  createRouter({ routes: {
    '/': { component: Grid },
    '/tile/:id': { component: TilePage, meta: { transition: { type: 'fade', duration: 360 } } },
  } })
  onCleanup(pageTransitions({ type: 'fade' }))
  return <div>
    <Router />
    {/* the modal route: <Button modal> opens a route here, over the page */}
    <Outlet name="modal">{(page: () => unknown, close: () => void) => <Dialog open onClose={close} title="Ayrıntı" size="md">{page()}</Dialog>}</Outlet>
  </div>
}
`
const SHARED_CSS = `.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: var(--m-space-3); margin: 0; padding: 0; list-style: none; }
.grid li { display: grid; gap: var(--m-space-1); justify-items: start; min-inline-size: 0; }
.link { display: block; inline-size: 100%; border-radius: var(--m-radius-3); text-decoration: none; }
.link:focus-visible { outline: 2px solid var(--m-primary); outline-offset: 2px; }
/* the small tile and the big one: the same look, one size each */
.tile, .big { display: grid; place-items: center; border-radius: var(--m-radius-3); color: #fff; font-weight: 600; box-shadow: var(--m-shadow-1); }
.tile { aspect-ratio: 1; inline-size: 100%; }
.big { inline-size: min(100%, 28rem); aspect-ratio: 16 / 10; font-size: var(--m-text-2xl); }
.detail { display: grid; gap: var(--m-space-4); }
.in-modal .big { inline-size: 100%; }
.c1 { background: var(--m-cat-1); } .c2 { background: var(--m-cat-2); } .c3 { background: var(--m-cat-3); }
.c4 { background: var(--m-cat-4); } .c5 { background: var(--m-cat-5); } .c6 { background: var(--m-cat-6); }
`

const ENGINE_TSX = `import { effect, onCleanup } from "march"
import { createRouter, Router } from "march/router"
import { motion, pageTransitions } from "march/motion"
import { Button, Field, Slider, Stack } from "march/ui"

// two pages that slide into each other: every frame of the slide is an animation of the motion engine
const First = () => <div class="stage c1">
  <strong>Birinci sayfa</strong>
  <Button href="/next" size="sm">İkinci sayfaya geç</Button>
</div>
const Second = () => <div class="stage c2">
  <strong>İkinci sayfa</strong>
  <Button href="/" size="sm">Birinci sayfaya dön</Button>
</div>

export function OneEngine() {
  createRouter({ routes: {
    '/': { component: First, meta: { transition: { type: 'slide', duration: 600 } } },
    '/next': { component: Second, meta: { transition: { type: 'slide', duration: 600 } } },
  } })
  onCleanup(pageTransitions({ type: 'slide' }))
  // the global speed slows the page transition too; "Stop all" makes the page change at once
  let $speed = motion.config().speed
  effect(() => { motion.config({ speed: $speed }, { persist: false }) })
  return <Stack gap={3}>
    <Router />
    <Field label={'Global hız: ' + $speed.toFixed(2) + '×'}><Slider bind:value={$speed} min={0.1} max={3} step={0.05} /></Field>
    <Stack direction="row" gap={2}>
      <Button variant={motion.paused() ? 'primary' : 'secondary'} on:click={() => motion.togglePause()}>{() => motion.paused() ? 'Tümünü sürdür' : 'Tümünü durdur'}</Button>
    </Stack>
  </Stack>
}
`
const ENGINE_CSS = `.stage { display: grid; place-items: center; align-content: center; gap: var(--m-space-3); min-block-size: 10rem; border-radius: var(--m-radius-3); color: #fff; font-size: var(--m-text-lg); }
.c1 { background: var(--m-cat-1); }
.c2 { background: var(--m-cat-2); }
`

export default function Transitions() {
  document.title = "Sayfa geçişleri · MarchJS"
  return <Section kicker="Hareket" title="Sayfa geçişleri" lead="Yönlendirici ile hareket motoru tek parça: her rota kendi geçişini seçer, geri gidince animasyon tersine döner, sağdan sola yazımda kayma yönü aynalanır. Destekleyen tarayıcıda View Transitions, ötekilerde motorun kendisi; hareketi azalt tercihinde geçiş anında olur.">
    <CodePanel id="rota-basina" step={1} title="Rota başına geçiş" text={<p>Her sekme ayrı bir rota ve geçişini rotanın <code>meta.transition</code> alanında taşır: <code>"fade"</code>, <code>"slide"</code> ya da süresiyle <code>{"{ type: \"scale\", duration: 320 }"}</code>. <code>pageTransitions()</code> geçişleri açar ve kendi geçişi olmayan rotaya varsayılanı verir. Tarayıcı geçmişinde Geri animasyonu tersine oynatır; sağdan sola yazımda kayma yönü aynalanır.</p>}>
      <ExampleIde label="Rota başına geçiş" files={[{ name: "RouteTransitions.tsx", code: ROUTES_TSX }, { name: "tabs.css", code: ROUTES_CSS }]} />
    </CodePanel>
    <CodePanel id="paylasilan-oge" step={2} title="Paylaşılan öğe" text={<p>Bir kareye bas: kare ızgaradaki yerinden kendi sayfasındaki yerine taşınır. Aynı <code>data-m-shared</code> adı iki sayfada da olunca öğe aradaki yolu gider. <code>&lt;Button modal&gt;</code> rotayı <code>&lt;Outlet name="modal"&gt;</code> içindeki pencerede açar; oradaki ileri ve geri düğmeleri pencerenin içini geçişle değiştirir.</p>}>
      <div class="cp-tall"><ExampleIde label="Paylaşılan öğe" files={[{ name: "SharedElement.tsx", code: SHARED_TSX }, { name: "tiles.css", code: SHARED_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="tek-motor" step={3} title="Tek motor" text={<p>Geçişin her karesi hareket motorunun bir animasyonu: <code>motion.config({"{ speed }"})</code> ile verilen global hız onu da yavaşlatır, <code>motion.togglePause()</code> ile Tümünü durdur açıkken sayfa anında değişir.</p>}>
      <ExampleIde label="Tek motor" files={[{ name: "OneEngine.tsx", code: ENGINE_TSX }, { name: "stage.css", code: ENGINE_CSS }]} />
    </CodePanel>
  </Section>
}
