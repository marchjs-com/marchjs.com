// Motion › Page transition effects (and the theme transitions: Tema geçişleri): ten variants (circle, wipe, stack, cube, flip,
// zoom-through, curtain, blinds, pixel dissolve, morph), a transition of your own, the theme wave and the one engine, each
// in MarchIDE's example layout (the preview and the code that draws it). Each example runs its own router (a memory
// address of its own in the preview). The site's own routes (/motion/pages/<variant>) still name a variant in
// meta.transition, so the variants (and "spiral") stay registered here for them.
import { usePageTransitions, PAGE_VARIANTS, definePageTransition } from "march/motion";
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// every variant usable as meta.transition of the site's /motion/pages/<variant> routes
usePageTransitions(...PAGE_VARIANTS)
definePageTransition("spiral", (side, dir, rtl) => {
  const k = (dir === "back" ? -1 : 1) * (rtl ? -1 : 1)
  const away = { opacity: 0, transform: `rotate(${-k * 180}deg) scale(0.6)` }, here = { opacity: 1, transform: "none" }
  if (side === "in") return dir === "forward" ? [{ ...away, zIndex: 2 }, { ...here, zIndex: 2 }] : [{ opacity: 1 }, { opacity: 1 }]
  return dir === "back" ? [{ ...here, zIndex: 2 }, { ...away, zIndex: 2 }] : [here, { opacity: 0.4, transform: "scale(.96)" }]
})

const TONES_CSS = `.t-o { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.t-b { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.t-g { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.t-p { background: var(--m-brand-purple); color: var(--m-on-brand-purple); }
`
const SCENE_CSS = `${TONES_CSS}/* the stage a page transition animates: the layers stay inside its box */
.scene { position: relative; overflow: clip; contain: paint; display: grid; align-content: end; justify-items: start; gap: var(--m-space-2);
  min-block-size: 15rem; padding: var(--m-space-5); border-radius: var(--m-radius-4, 1rem); }
.scene p { position: relative; margin: 0; max-inline-size: 46ch; }
.scene .m-btn { position: relative; }
.kicker { position: relative; font-size: var(--m-text-sm, .875rem); opacity: .85; }
.title { position: relative; font-size: clamp(1.75rem, 6vw, 3rem); line-height: 1; }
.ring { position: absolute; inset-block-start: -4rem; inset-inline-end: -3rem; inline-size: 14rem; aspect-ratio: 1; border-radius: 50%;
  border: 1.5rem solid color-mix(in oklab, currentColor 22%, transparent); }
.ball { position: absolute; inset-block-start: 2rem; inset-inline-end: 8rem; inline-size: 3rem; aspect-ratio: 1; border-radius: 50%;
  background: color-mix(in oklab, currentColor 30%, transparent); }
`

const VARIANTS_TSX = `import { effect, onCleanup } from "march"
import { createRouter, memoryHistory, Router, Link, back } from "march/router"
import { pageTransitions, usePageTransitions, PAGE_VARIANTS } from "march/motion"
import { Button, Field, Slider, Stack, Toggle } from "march/ui"

// every variant is its own export: register the ones you use (only those are bundled), then name one per route
usePageTransitions(...PAGE_VARIANTS)

interface Info { label: string; text: string; tone: string }
const INFO: Record<string, Info> = {
  circle: { label: "Daire", text: "Yeni sayfa son basılan noktadan büyüyen bir daire içinde açılır; geri dönünce aynı noktaya kapanır.", tone: "o" },
  wipe: { label: "Silme", text: "Yeni sayfa satır sonundan başlayan düz bir silme ile gelir; sağdan sola yazımda aynalanır.", tone: "b" },
  stack: { label: "Yığın", text: "Yeni sayfa eskisinin üstüne kayar, eskisi geriye çekilip kararır; geri dönünce üstteki kayıp gider.", tone: "g" },
  cube: { label: "Küp", text: "İki sayfa bir küpün komşu yüzleri: kenar boyunca birlikte döner.", tone: "p" },
  flip: { label: "Çevir", text: "Sayfa bir kart gibi döner; yeni sayfa kartın arka yüzü.", tone: "o" },
  "zoom-through": { label: "İçinden geç", text: "Eski sayfa izleyiciye doğru büyüyüp kaybolur, yenisi uzaktan gelir.", tone: "b" },
  curtain: { label: "Perde", text: "Yeni sayfa ortadan iki yana açılan bir perde gibi belirir.", tone: "g" },
  blinds: { label: "Panjur", text: "Dikey şeritler aynı anda açılır.", tone: "p" },
  pixel: { label: "Piksel", text: "Yeni sayfa hücre hücre, karışık sırayla belirir.", tone: "o" },
  morph: { label: "Morph", text: "Yeni sayfa basılan bağlantının kutusundan sayfa boyutuna büyür.", tone: "b" },
}
const NAMES = PAGE_VARIANTS.map((v) => v.name)

// a route's page: the stage the transition animates (the variant comes from the route's params)
function Scene(props: { params: { v?: string } }) {
  const v = props.params.v ?? "circle", info = INFO[v] ?? INFO.circle!
  return <div class={"scene t-" + info.tone}>
    <span class="ring" aria-hidden="true" /><span class="ball" aria-hidden="true" />
    <span class="kicker">{(NAMES.indexOf(v) + 1) + " / " + NAMES.length}</span>
    <strong class="title">{info.label}</strong>
    <p>{info.text}</p>
    <Button size="sm" variant="secondary" on:click={() => back()}>Geri</Button>
  </div>
}

export function PageVariants() {
  let $dur = 720
  let $rtl = false
  // one route per variant: meta.transition names it (a function of the params, read on every visit)
  const router = createRouter({
    routes: { "/:v": { component: Scene, meta: { transition: (p: { v?: string }) => ({ type: p.v ?? "circle", duration: $dur, easing: "in-out" }) } } },
    history: memoryHistory("/circle"),
  })
  // page transitions on (after the router); going back, the page left decides, so the same transition plays reversed
  const off = pageTransitions()
  onCleanup(() => { off(); router.dispose() })
  // the directional variants mirror in right-to-left text
  effect(() => { document.documentElement.setAttribute("dir", $rtl ? "rtl" : "ltr") })
  onCleanup(() => document.documentElement.setAttribute("dir", "ltr"))

  return <Stack gap={3}>
    <Router />
    <nav class="variants" aria-label="Geçişler">
      {NAMES.map((n) => <Link href={"/" + n} class={"variant t-" + INFO[n]!.tone}>{INFO[n]!.label}</Link>)}
    </nav>
    <Stack direction="row" gap={4} align="center" wrap>
      <Field label="Süre"><Slider bind:value={$dur} min={300} max={1600} step={20} format={(v: number) => v + " ms"} /></Field>
      <Toggle bind:value={$rtl} label="Sağdan sola (RTL)" />
    </Stack>
  </Stack>
}
`
const VARIANTS_CSS = `${SCENE_CSS}.variants { display: grid; grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr)); gap: var(--m-space-2); }
.variant { display: grid; place-items: center; min-block-size: 3.25rem; padding: var(--m-space-2); border-radius: var(--m-radius-3);
  text-decoration: none; font-weight: 600; text-align: center; transition: transform .15s; }
.variant:hover { transform: translateY(-2px); }
.variant[aria-current="page"] { outline: 3px solid var(--m-text); outline-offset: 2px; }
.variant:focus-visible { outline: 3px solid var(--m-accent, var(--m-primary)); outline-offset: 2px; }
`

const THEME_TSX = `import { effect, onCleanup } from "march"
import { installThemeWave, type ThemeWaveShape } from "march/motion"
import { Button, Field, Segmented, Slider, Stack, setTheme, resolvedTheme, setColorTheme, colorTheme, colorThemes } from "march/ui"

interface Shape { value: ThemeWaveShape; label: string }
const SHAPES: Shape[] = [
  { value: "drip", label: "Boya dökme" }, { value: "spray", label: "Sprey" }, { value: "circle", label: "Daire" },
  { value: "sweep", label: "Süpürme" }, { value: "splat", label: "Lekeler" },
]

export function ThemeWaves() {
  let $shape: ThemeWaveShape = "drip"
  let $dur = 0
  // every setTheme / setColorTheme / setAccent from now on comes in with this wave; installed again when the choice changes.
  // The spray draws finer specks with a paint worklet on your own origin: installThemeWave({ shape: "spray", worklet: "/spray-worklet.js" })
  let off = () => {}
  effect(() => { off(); off = installThemeWave({ shape: $shape, duration: $dur || undefined }) })
  onCleanup(() => off())

  const nextColorTheme = () => {
    const list = colorThemes(), at = list.findIndex((t) => t.id === colorTheme())
    setColorTheme(list[(at + 1) % list.length]!.id)
  }
  return <Stack gap={4}>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" on:click={() => setTheme(resolvedTheme() === "dark" ? "light" : "dark")}>{() => (resolvedTheme() === "dark" ? "Açık temaya geç" : "Koyu temaya geç")}</Button>
      <Button variant="secondary" on:click={nextColorTheme}>Sonraki renk teması</Button>
    </Stack>
    <Field label="Geçiş"><Segmented bind:value={$shape} aria-label="Geçiş" options={SHAPES} /></Field>
    <Field label="Süre (0: kendi süresi)"><Slider bind:value={$dur} min={0} max={4000} step={100} format={(v: number) => v + " ms"} /></Field>
  </Stack>
}
`

const CUSTOM_TSX = `import { onCleanup } from "march"
import { createRouter, memoryHistory, Router, navigate, back } from "march/router"
import { definePageTransition, pageTransitions } from "march/motion"
import { Button, Field, Slider, Stack } from "march/ui"

// the two pages of this small app: both come and go with the "spiral" transition
function Start() {
  return <div class="scene t-o">
    <span class="ring" aria-hidden="true" />
    <span class="kicker">Başlangıç</span>
    <Button variant="primary" on:click={() => navigate("/spiral")}>Sarmal ile git</Button>
  </div>
}
function Spiral() {
  return <div class="scene t-g">
    <span class="ball" aria-hidden="true" />
    <span class="kicker">definePageTransition</span>
    <strong class="title">Sarmal</strong>
    <p>Bu sayfanın kendi tanımladığı geçiş: definePageTransition ile dönerek büyür.</p>
    <Button size="sm" variant="secondary" on:click={() => back()}>Geri</Button>
  </div>
}

export function CustomTransition() {
  let $spin = 180
  let $depth = 60
  // a transition of your own: keyframes per side (in, out) and direction (forward, back); back plays the old page out on top
  definePageTransition("spiral", (side, dir, rtl) => {
    const k = (dir === "back" ? -1 : 1) * (rtl ? -1 : 1)
    const away = { opacity: 0, transform: \`rotate(\${-k * $spin}deg) scale(\${$depth / 100})\` }, here = { opacity: 1, transform: "none" }
    if (side === "in") return dir === "forward" ? [{ ...away, zIndex: 2 }, { ...here, zIndex: 2 }] : [{ opacity: 1 }, { opacity: 1 }]
    return dir === "back" ? [{ ...here, zIndex: 2 }, { ...away, zIndex: 2 }] : [here, { opacity: 0.4, transform: "scale(.96)" }]
  })
  // a route names it: meta.transition
  const spiral = { transition: { type: "spiral", duration: 720, easing: "in-out" } }
  const router = createRouter({ routes: { "/": { component: Start, meta: spiral }, "/spiral": { component: Spiral, meta: spiral } }, history: memoryHistory("/") })
  const off = pageTransitions()
  onCleanup(() => { off(); router.dispose() })

  return <Stack gap={4}>
    <Router />
    <Stack direction="row" gap={4} align="center" wrap>
      <span class="dial" aria-hidden="true" style={{ transform: \`rotate(\${$spin}deg) scale(\${$depth / 100})\` }} />
      <Field label="Dönüş"><Slider bind:value={$spin} min={0} max={360} step={15} format={(v: number) => v + "°"} /></Field>
      <Field label="Derinlik"><Slider bind:value={$depth} min={20} max={100} step={5} format={(v: number) => v + "%"} /></Field>
    </Stack>
  </Stack>
}
`
const CUSTOM_CSS = `${SCENE_CSS}.dial { inline-size: 4.5rem; aspect-ratio: 1; border-radius: var(--m-radius-3); transition: transform .2s;
  background: conic-gradient(var(--m-brand-orange) 0 25%, var(--m-brand-blue) 0 50%, var(--m-brand-green) 0 75%, var(--m-brand-purple) 0); }
`

const ENGINE_TSX = `import { onCleanup } from "march"
import { createRouter, memoryHistory, Router, navigate, back } from "march/router"
import { motion, pageTransitions, usePageTransitions, cube } from "march/motion"
import { Button, Stack } from "march/ui"

usePageTransitions(cube)

function One() {
  return <div class="scene t-p">
    <span class="ring" aria-hidden="true" />
    <strong class="title">Küp</strong>
    <p>İki sayfa bir küpün komşu yüzleri: kenar boyunca birlikte döner.</p>
    <Button size="sm" variant="secondary" on:click={() => navigate("/two")}>Öbür yüz</Button>
  </div>
}
function Two() {
  return <div class="scene t-b">
    <span class="ball" aria-hidden="true" />
    <strong class="title">Öbür yüz</strong>
    <Button size="sm" variant="secondary" on:click={() => back()}>Geri</Button>
  </div>
}

export function OneEngine() {
  const meta = { transition: { type: "cube", duration: 700 } }
  const router = createRouter({ routes: { "/": { component: One, meta }, "/two": { component: Two, meta } }, history: memoryHistory("/") })
  const off = pageTransitions()
  onCleanup(() => { off(); router.dispose() })
  // every frame of a page swap is an engine animation: the global speed slows it too, "pause all" makes the swap instant
  return <Stack gap={3}>
    <Router />
    <Stack direction="row" gap={2} wrap>
      <Button variant="secondary" on:click={() => motion.config({ speed: motion.config().speed === 1 ? 0.25 : 1 })}>{() => (motion.config().speed === 1 ? "Ağır çekim" : "Normal hız")}</Button>
      <Button variant={() => (motion.paused() ? "primary" : "ghost")} on:click={() => motion.togglePause()}>{() => (motion.paused() ? "Tümünü sürdür" : "Tümünü durdur")}</Button>
    </Stack>
  </Stack>
}
`

export default function MotionPages() {
  document.title = "Sayfa geçişi efektleri · MarchJS"
  return <Section kicker="Hareket" title="Sayfa geçişi efektleri" lead="On geçiş, her biri ayrı dışa aktarım: yalnız kullandıklarını kaydet, sonra rota başına meta.transition ile seç. Geri gidince geçiş tersine oynar; yönlü olanlar sağdan sola yazımda aynalanır. View Transitions olan tarayıcıda sözde öğeler, ötekilerde sayfanın kendisi motorla canlanır.">
    <CodePanel id="rota-basina" step={1} title="Rota başına geçiş" text={<p>Her geçiş <code>march/motion</code>'dan ayrı bir dışa aktarımdır: <code>usePageTransitions</code> ile kaydet, <code>pageTransitions()</code> ile aç, rota başına <code>meta.transition</code> ile seç. Bir karta bas: o rotanın geçişi oynar; Geri ile dön. Süreyi değiştir, sağdan sola yazımda yönlü geçişlerin aynalandığını gör.</p>}>
      <div class="cp-tall"><ExampleIde label="Rota başına geçiş" files={[{ name: "PageVariants.tsx", code: VARIANTS_TSX }, { name: "pages.css", code: VARIANTS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="tema-gecisleri" step={2} title="Tema geçişleri" text={<p><code>installThemeWave</code> kurulunca tema, renk teması, vurgu ya da koyu / açık her değişince yeni görünüm seçtiğin dalgayla gelir. Geçiş boyunca sayfa canlı ve tıklanabilir kalır; eski görünüm üstte canlı bir kopya olarak durur ve boyanarak kaybolur. Bir geçiş seç, sonra temayı değiştir.</p>}>
      <ExampleIde label="Tema geçişleri" files={[{ name: "ThemeWaves.tsx", code: THEME_TSX }]} />
    </CodePanel>
    <CodePanel id="kendi-gecisin" step={3} title="Kendi geçişin" text={<p><code>definePageTransition</code> ile yeni bir ad eklenir: her taraf (giden, gelen) ve yön (ileri, geri) için keyframe döndür, rotada <code>meta.transition</code> ile o adı seç. Açıyı ve derinliği değiştir, sonra Sarmal ile git.</p>}>
      <ExampleIde label="Kendi geçişin" files={[{ name: "CustomTransition.tsx", code: CUSTOM_TSX }, { name: "pages.css", code: CUSTOM_CSS }]} />
    </CodePanel>
    <CodePanel id="tek-motor" step={4} title="Tek motor" text={<p>Geçişin her karesi motorun bir animasyonu: <code>{"motion.config({ speed })"}</code> ile global hız onu da yavaşlatır, <code>motion.togglePause()</code> ile Tümünü durdur açıkken sayfa anında değişir. Ağır çekimi aç ve öbür yüze geç.</p>}>
      <ExampleIde label="Tek motor" files={[{ name: "OneEngine.tsx", code: ENGINE_TSX }, { name: "pages.css", code: SCENE_CSS }]} />
    </CodePanel>
  </Section>
}
