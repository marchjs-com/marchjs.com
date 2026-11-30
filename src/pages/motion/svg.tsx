// Motion › SVG: stroke drawing, path morph (any point count), motion along a path, clip reveals and SVG filters
// (blur, displacement, goo), each in MarchIDE's example layout (the preview and the code that draws it). Every
// animation is an engine Playback: global speed and "Stop all" reach it.
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// the options row every example draws above its preview
const CONTROLS_CSS = `.controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: var(--m-space-3); align-items: end; }
.stage { display: grid; place-items: center; min-block-size: 12rem; }
`

const DRAW_TSX = `import { effect } from "march"
import { drawPath } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack, Toggle } from "march/ui"

const EASES = [
  { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" }, { value: "back", label: "geri" },
  { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function DrawPath() {
  let $duration = 1400
  let $stagger = 120
  let $ease = "in-out"
  let $erase = false
  let art: SVGSVGElement | undefined

  // drawPath gives every line pathLength=1, so nothing is measured; stagger starts them one after another.
  // Erasing is the same path played backwards: from 1 to 0.
  const draw = () => {
    if (!art) return
    const timing = { duration: $duration, easing: $ease, stagger: $stagger }
    drawPath(art.querySelectorAll(".ink"), $erase ? { ...timing, from: 1, to: 0 } : timing)
  }
  // play once at the start and again whenever an option changes
  effect(() => { void [$duration, $stagger, $ease, $erase]; queueMicrotask(draw) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={400} max={3000} step={100} /></Field>
      <Field label={"Sıra aralığı: " + $stagger + " ms"}><Slider bind:value={$stagger} min={0} max={400} step={20} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
      <Toggle bind:value={$erase} label="Sil" />
    </div>
    <div class="stage">
      <svg class="art" viewBox="0 0 320 170" role="img" aria-label="Dağlar, güneş ve dalga çizimi" ref={(el: SVGSVGElement) => { art = el }}>
        <circle class="ink orange" cx="232" cy="52" r="26" />
        <path class="ink purple" d="M14 140L88 54L128 100L168 62L238 140" />
        <path class="ink blue" d="M10 150C40 136 60 164 90 150S140 136 170 150S220 164 250 150S290 136 312 150" />
        <path class="ink green" d="M40 30C56 18 70 18 84 30M96 22C108 12 120 12 132 22" />
        <path class="ink orange" d="M232 14V4M266 52H276M232 90V100M188 52H198" />
      </svg>
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={draw}>Tekrar oynat</Button>
  </Stack>
}
`
const DRAW_CSS = CONTROLS_CSS + `.art { inline-size: min(100%, 26rem); block-size: auto; }
.ink { fill: none; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.orange { stroke: var(--m-brand-orange); }
.blue { stroke: var(--m-brand-blue); }
.green { stroke: var(--m-brand-green); }
.purple { stroke: var(--m-brand-purple); }
`

const MORPH_TSX = `import { effect } from "march"
import { morphPath } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack } from "march/ui"

// a star (or a hexagon: 3 points, equal radii) drawn as one path around the centre of a 200 × 200 box
const star = (n: number, r1: number, r2: number): string => {
  const p: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? r2 : r1
    p.push((100 + r * Math.cos(a)).toFixed(1) + " " + (100 + r * Math.sin(a)).toFixed(1))
  }
  return "M" + p.join("L") + "Z"
}

interface Shape { label: string; d: string }
const SHAPES: Record<string, Shape> = {
  circle: { label: "daire", d: "M100 22A78 78 0 1 1 99.9 22Z" },
  star: { label: "yıldız", d: star(5, 84, 36) },
  heart: { label: "kalp", d: "M100 172C44 128 14 98 30 58C46 22 88 28 100 62C112 28 154 22 170 58C186 98 156 128 100 172Z" },
  blob: { label: "damla", d: "M104 24C150 22 182 58 178 104C174 150 140 178 98 176C52 174 22 146 24 100C26 56 60 26 104 24Z" },
  hex: { label: "altıgen", d: star(3, 82, 82) },
  bolt: { label: "şimşek", d: "M118 14L44 112H96L80 186L156 84H104Z" },
}
const EASES = [
  { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" }, { value: "back", label: "geri" },
  { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function PathMorph() {
  let $shape = "star"
  let $ease = "spring"
  let $points = 72
  let $duration = 700
  let path: SVGPathElement | undefined

  // paths with the same commands blend number by number; others are resampled to evenly spaced points
  // (points: how many) and lined up so each point travels the least
  const morph = () => { if (path) morphPath(path, SHAPES[$shape]!.d, { easing: $ease, points: $points, duration: $duration }) }
  effect(() => { void [$shape, $ease, $points, $duration]; queueMicrotask(morph) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label="Şekil"><Select bind:value={$shape} options={Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.label }))} placeholder={false} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
      <Field label={"Nokta: " + $points}><Slider bind:value={$points} min={12} max={160} step={4} /></Field>
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={200} max={2000} step={50} /></Field>
    </div>
    <div class="stage">
      <svg class="shape" viewBox="0 0 200 200" role="img" aria-label={"Şekil: " + SHAPES[$shape]!.label}>
        <defs><linearGradient id="morph-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="from" /><stop offset="1" class="to" /></linearGradient></defs>
        <path d={SHAPES.circle!.d} fill="url(#morph-grad)" ref={(el: SVGPathElement) => { path = el }} />
      </svg>
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={morph}>Tekrar oynat</Button>
  </Stack>
}
`
const MORPH_CSS = CONTROLS_CSS + `.shape { inline-size: min(100%, 13rem); block-size: auto; filter: drop-shadow(0 10px 18px color-mix(in oklab, var(--m-brand-purple) 30%, transparent)); }
.from { stop-color: var(--m-brand-orange); }
.to { stop-color: var(--m-brand-purple); }
`

const FOLLOW_TSX = `import { effect, onCleanup } from "march"
import { followPath, type Playback } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack, Toggle } from "march/ui"

const ROAD = "M20 128C70 20 130 18 160 84S250 160 300 36"
// no bounce here: it would overshoot the ends of the road
const EASES = [
  { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" }, { value: "back", label: "geri" },
  { value: "linear", label: "doğrusal" },
]

export function AlongAPath() {
  let $rotate = true
  let $loop = true
  let $duration = 2600
  let $ease = "in-out"
  let plane: SVGGElement | undefined
  let trail: SVGPathElement | undefined
  let flight: Playback | null = null

  // the plane sits on the road and turns with its tangent (rotate); the trail is drawn in the same frame.
  // One engine value drives both: pausing stops them together.
  const fly = () => {
    if (!plane || !trail) return
    flight?.cancel()
    flight = followPath(plane, ROAD, {
      rotate: $rotate, trail, duration: $duration, easing: $ease,
      iterations: $loop ? Infinity : 1, direction: $loop ? "alternate" : "normal",
    })
  }
  effect(() => { void [$rotate, $loop, $duration, $ease]; queueMicrotask(fly) })
  // an endless flight stops with the component
  onCleanup(() => flight?.cancel())

  return <Stack gap={3}>
    <div class="controls">
      <Toggle bind:value={$rotate} label="Teğete dön" />
      <Toggle bind:value={$loop} label="Gidip gel" />
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={800} max={6000} step={200} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
    </div>
    <div class="stage">
      <svg class="road" viewBox="0 0 320 160" role="img" aria-label="Yol boyunca uçan ok">
        <path class="dashes" d={ROAD} />
        <path class="trail" d={ROAD} ref={(el: SVGPathElement) => { trail = el }} />
        <g ref={(el: SVGGElement) => { plane = el }}><path class="plane" d="M-12 -9L14 0L-12 9L-6 0Z" /></g>
      </svg>
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={fly}>Tekrar oynat</Button>
  </Stack>
}
`
const FOLLOW_CSS = CONTROLS_CSS + `.road { inline-size: min(100%, 26rem); block-size: auto; overflow: visible; }
.dashes { fill: none; stroke: var(--m-border); stroke-width: 3; stroke-dasharray: 2 8; stroke-linecap: round; }
.trail { fill: none; stroke: var(--m-brand-blue); stroke-width: 4; stroke-linecap: round; }
.plane { fill: var(--m-brand-orange); }
`

const CLIP_TSX = `import { effect, If } from "march"
import { clipReveal, type ClipShape, type ClipSide } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack, Toggle } from "march/ui"

const SHAPES = [
  { value: "circle", label: "daire" }, { value: "wipe", label: "silme" }, { value: "diamond", label: "elmas" },
  { value: "curtain", label: "perde" }, { value: "blinds", label: "panjur" }, { value: "inset", label: "çerçeve" },
]
const SIDES = [{ value: "start", label: "baş" }, { value: "end", label: "son" }, { value: "top", label: "üst" }, { value: "bottom", label: "alt" }]

export function ClipReveal() {
  let $shape = "circle" as ClipShape
  let $from = "start" as ClipSide
  let $count = 7
  let $vertical = false
  let $hide = false
  // where the circle and the diamond open from, in % of the poster: the point you press
  let origin = { x: 50, y: 50 }
  let poster: HTMLElement | undefined

  // clip-path shapes: a wipe mirrors in right-to-left text, the blinds' strips open together;
  // hide plays it the other way, fill: "forwards" keeps the last frame
  const reveal = () => {
    if (poster) clipReveal(poster, { shape: $shape, origin, from: $from, count: $count, vertical: $vertical, hide: $hide, duration: 900, fill: "forwards" })
  }
  const at = (e: PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    origin = { x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) }
    reveal()
  }
  effect(() => { void [$shape, $from, $count, $vertical, $hide]; queueMicrotask(reveal) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label="Şekil"><Select bind:value={$shape} options={SHAPES} placeholder={false} /></Field>
      <If when={$shape === "wipe"}><Field label="Başlangıç"><Select bind:value={$from} options={SIDES} placeholder={false} /></Field></If>
      <If when={$shape === "blinds"}>
        <Field label={"Şerit: " + $count}><Slider bind:value={$count} min={2} max={16} /></Field>
        <Toggle bind:value={$vertical} label="Dikey" />
      </If>
      <Toggle bind:value={$hide} label="Gizle" />
    </div>
    <div class="stage">
      <div class="wrap" on:pointerdown={at}>
        <div class="poster" ref={(el: HTMLElement) => { poster = el }}>
          <span class="dot d1" /><span class="dot d2" /><span class="dot d3" />
          <strong>HADİ</strong><span>Yaz koleksiyonu</span>
        </div>
      </div>
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={reveal}>Tekrar oynat</Button>
  </Stack>
}
`
const CLIP_CSS = CONTROLS_CSS + `.wrap { inline-size: min(100%, 24rem); cursor: crosshair; border-radius: var(--m-radius-3);
  background: repeating-linear-gradient(45deg, var(--m-surface-2, var(--m-bg-subtle)) 0 8px, transparent 8px 16px); }
.poster { position: relative; overflow: hidden; display: grid; align-content: end; gap: var(--m-space-1); aspect-ratio: 16 / 10;
  padding: var(--m-space-4); border-radius: var(--m-radius-3); color: var(--m-on-brand-purple);
  background: linear-gradient(135deg, var(--m-brand-purple), var(--m-brand-blue)); }
.poster strong { font-size: var(--m-text-3xl, 2rem); line-height: 1; position: relative; }
.poster span:not(.dot) { position: relative; opacity: .9; }
.dot { position: absolute; border-radius: 50%; }
.d1 { inline-size: 9rem; aspect-ratio: 1; inset-block-start: -3rem; inset-inline-end: -2rem; background: var(--m-brand-orange); }
.d2 { inline-size: 4rem; aspect-ratio: 1; inset-block-start: 2rem; inset-inline-start: 40%; background: var(--m-brand-green); }
.d3 { inline-size: 6rem; aspect-ratio: 1; inset-block-end: -2.5rem; inset-inline-end: 30%; border: 10px solid color-mix(in oklab, var(--m-on-brand-purple) 40%, transparent); }
`

const FILTER_TSX = `import { effect, If } from "march"
import { filterBlur, displace } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack } from "march/ui"

const FILTERS = [{ value: "displace", label: "dalga" }, { value: "blur", label: "bulanıklık" }]
const AXES = [{ value: "x", label: "yatay" }, { value: "y", label: "dikey" }, { value: "both", label: "ikisi" }]

export function SvgFilters() {
  let $filter = "displace"
  let $axis = "x"
  let $amount = 60
  let $frequency = 0.02
  let card: HTMLElement | undefined

  // the filter's numbers run on the engine: a one-way blur settles to sharp like a motion trail,
  // turbulence with displacement ripples and calms down
  const play = () => {
    if (!card) return
    if ($filter === "blur") filterBlur(card, { from: $amount / 3, axis: $axis as "x" | "y" | "both", duration: 900 })
    else displace(card, { from: $amount, frequency: $frequency, duration: 1400 })
  }
  effect(() => { void [$filter, $axis, $amount, $frequency]; queueMicrotask(play) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label="Filtre"><Select bind:value={$filter} options={FILTERS} placeholder={false} /></Field>
      <If when={$filter === "blur"}><Field label="Eksen"><Select bind:value={$axis} options={AXES} placeholder={false} /></Field></If>
      <Field label={"Güç: " + $amount}><Slider bind:value={$amount} min={10} max={120} step={5} /></Field>
      <If when={$filter === "displace"}><Field label={"Sıklık: " + $frequency}><Slider bind:value={$frequency} min={0.005} max={0.08} step={0.005} /></Field></If>
    </div>
    <div class="stage">
      <div class="card" ref={(el: HTMLElement) => { card = el }}>
        <strong>HADİ</strong><span>Dalga dalga gelir</span>
      </div>
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={play}>Tekrar oynat</Button>
  </Stack>
}
`
const FILTER_CSS = CONTROLS_CSS + `.card { display: grid; gap: var(--m-space-1); place-items: center; inline-size: min(100%, 20rem); padding: var(--m-space-6) var(--m-space-4);
  border-radius: var(--m-radius-3); color: var(--m-on-brand-orange); background: radial-gradient(circle at 30% 20%, var(--m-brand-orange), var(--m-brand-purple)); }
.card strong { font-size: var(--m-text-3xl, 2rem); line-height: 1; }
`

const GOO_TSX = `import { effect, onCleanup } from "march"
import { animate, goo, type Playback } from "march/motion"
import { Field, Slider, Stack, Toggle } from "march/ui"

// each blob circles the centre at its own radius; odd ones turn the other way
const RADII = [0, 46, 64, 30, 56]

export function Goo() {
  let $on = true
  let $blur = 12
  let box: HTMLElement | undefined
  let off: (() => void) | null = null
  const orbits: Playback[] = []

  // goo: a blur and an alpha contrast, so blobs melt into each other where they meet; it returns its own "off"
  const melt = () => {
    off?.(); off = null
    if (box && $on) off = goo(box, { blur: $blur })
  }
  effect(() => { void [$on, $blur]; queueMicrotask(melt) })

  // the engine turns the blobs with endless animations
  const orbit = (el: HTMLElement, i: number) => {
    const r = RADII[i]!, s = i % 2 ? -1 : 1
    queueMicrotask(() => orbits.push(animate(el, [
      { transform: "rotate(0deg) translateX(" + r + "px) rotate(0deg)" },
      { transform: "rotate(" + s * 360 + "deg) translateX(" + r + "px) rotate(" + -s * 360 + "deg)" },
    ], { duration: 3600 + i * 900, iterations: Infinity, easing: "linear" })))
  }
  onCleanup(() => { off?.(); for (const p of orbits) p.cancel() })

  return <Stack gap={3}>
    <div class="controls">
      <Toggle bind:value={$on} label="Goo" />
      <Field label={"Erime: " + $blur}><Slider bind:value={$blur} min={4} max={24} disabled={!$on} /></Field>
    </div>
    <div class="stage">
      <div class="goo" ref={(el: HTMLElement) => { box = el }} aria-hidden="true">
        {RADII.map((_, i) => <span class={"blob b" + i} ref={(el: HTMLElement) => orbit(el, i)} />)}
      </div>
    </div>
  </Stack>
}
`
const GOO_CSS = CONTROLS_CSS + `.goo { position: relative; inline-size: 12rem; aspect-ratio: 1; }
.blob { position: absolute; inset-block-start: 50%; inset-inline-start: 50%; inline-size: 3rem; aspect-ratio: 1; margin: -1.5rem;
  border-radius: 50%; background: var(--m-brand-orange); }
.b0 { inline-size: 4.5rem; margin: -2.25rem; }
.b2 { inline-size: 2.4rem; margin: -1.2rem; }
.b3 { inline-size: 2rem; margin: -1rem; }
`

export default function MotionSvg() {
  document.title = "SVG animasyonları · MarchJS"
  return <Section kicker="Hareket" title="SVG animasyonları" lead="Çizgiler çizilerek belirir, şekiller nokta sayıları farklı olsa da birbirine dönüşür, öğeler bir yol boyunca yön alarak ilerler; kırpma ve SVG filtreleri ile ortaya çıkış. Hepsi tek hareket motorunda: global hız, Tümünü durdur ve hareketi azalt tercihi her birine ulaşır.">
    <CodePanel id="yol-cizimi" step={1} title="Yol çizimi" text={<p><code>drawPath</code> her çizgiye <code>pathLength=1</code> verir, böylece uzunluk ölçülmeden çizilir; <code>stagger</code> çizgileri sırayla başlatır. <strong>Sil</strong> aynı yolu tersine oynatır (<code>from: 1, to: 0</code>). Süreyi, aralığı ya da eğriyi değiştir: çizim baştan oynar.</p>}>
      <div class="cp-tall"><ExampleIde label="Yol çizimi" files={[{ name: "DrawPath.tsx", code: DRAW_TSX }, { name: "draw.css", code: DRAW_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="yol-morph" step={2} title="Yol morph" text={<p><code>morphPath</code> bir yolu ötekine dönüştürür: komutları aynı olan yollar sayı sayı, farklı olanlar eşit aralıklı noktalara yeniden örneklenip en az yolu gidecek biçimde hizalanarak. Bir şekil seç; <code>points</code> artınca ara şekiller daha düzgün olur.</p>}>
      <div class="cp-tall"><ExampleIde label="Yol morph" files={[{ name: "PathMorph.tsx", code: MORPH_TSX }, { name: "morph.css", code: MORPH_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="yol-boyunca" step={3} title="Yol boyunca" text={<p><code>followPath</code> öğeyi yolun üstüne yerleştirir ve <code>rotate</code> ile teğete göre döndürür; <code>trail</code> izi aynı karede çizer. Motorun tek değeri ikisini birden sürer: duraklatınca birlikte durur. Teğete dönmeyi ya da gidip gelmeyi kapatıp farkı gör.</p>}>
      <div class="cp-tall"><ExampleIde label="Yol boyunca" files={[{ name: "AlongAPath.tsx", code: FOLLOW_TSX }, { name: "road.css", code: FOLLOW_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="kirpma" step={4} title="Kırpma ile ortaya çıkış" text={<p><code>clipReveal</code> clip-path şekilleriyle açar: daire ve elmas tıkladığın noktadan (<code>origin</code>, % olarak) açılır, silme yazı yönüne göre aynalanır, panjur şeritleri birlikte açılır. Afişin üstüne tıkla; <strong>Gizle</strong> aynı hareketi kapatarak oynatır.</p>}>
      <div class="cp-tall"><ExampleIde label="Kırpma ile ortaya çıkış" files={[{ name: "ClipReveal.tsx", code: CLIP_TSX }, { name: "poster.css", code: CLIP_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="filtreler" step={5} title="SVG filtreleri" text={<p>Filtrenin sayıları motorda akar: <code>filterBlur</code> yönlü bulanıklığı bir hareket izi gibi keskinliğe oturtur, <code>displace</code> türbülans ile yer değiştirmeyi dalgalandırıp durultur. Filtreyi, gücü ve sıklığı değiştir.</p>}>
      <div class="cp-tall"><ExampleIde label="SVG filtreleri" files={[{ name: "SvgFilters.tsx", code: FILTER_TSX }, { name: "filters.css", code: FILTER_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="goo" step={6} title="Goo" text={<p><code>goo</code> kapsayıcıya bulanıklık ve alfa kontrastı uygular: damlalar birbirine yaklaşınca kaynaşır; dönen işlev filtreyi kaldırır. Damlaları <code>animate</code> ile motorun sonsuz animasyonları döndürür. Goo'yu kapatınca damlalar ayrı görünür.</p>}>
      <ExampleIde label="Goo" files={[{ name: "Goo.tsx", code: GOO_TSX }, { name: "goo.css", code: GOO_CSS }]} />
    </CodePanel>
  </Section>
}
