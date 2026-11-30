// Motion › Scroll: scroll-linked timelines, parallax layers, a sticky stage that steps through its scenes and a
// progress indicator, each in MarchIDE's example layout (the preview and the code that draws it). Every example scrolls
// in a box of its own (`source`), so it works inside the preview's frame; the page scroll works the same without it.
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// the colours of the cards, shared by the examples' stylesheets
const TONES_CSS = `.t-o { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.t-b { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.t-g { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.t-p { background: var(--m-brand-purple); color: var(--m-on-brand-purple); }
`
// a scroll box: the examples scroll inside it, not the page
const BOX_CSS = `.box { position: relative; inline-size: 100%; block-size: 18rem; overflow: auto; overscroll-behavior: contain;
  border-radius: var(--m-radius-3); background: var(--m-surface-2, var(--m-bg-subtle)); padding: var(--m-space-3);
  box-sizing: border-box; display: grid; align-content: start; gap: var(--m-space-3); }
.box:focus-visible { outline: 2px solid var(--m-accent, var(--m-primary)); outline-offset: 2px; }
`

const TIMELINE_TSX = `import { effect, onCleanup } from "march"
import { scrollTimeline } from "march/motion"
import { Field, Segmented, Slider, Stack, Toggle } from "march/ui"

interface Effect { label: string; frames: Keyframe[] }
// each effect is a pair of keyframes: how a card looks before it scrolls in, and after
const FX: Record<string, Effect> = {
  rise: { label: "yüksel", frames: [{ opacity: 0, transform: "translateY(60px) scale(.94)" }, { opacity: 1, transform: "none" }] },
  turn: { label: "dön", frames: [{ opacity: 0, transform: "perspective(700px) rotateX(55deg)" }, { opacity: 1, transform: "none" }] },
  slide: { label: "kay", frames: [{ opacity: 0, transform: "translateX(-40%)" }, { opacity: 1, transform: "none" }] },
  blur: { label: "netleş", frames: [{ opacity: 0, filter: "blur(12px)", transform: "scale(1.08)" }, { opacity: 1, filter: "blur(0px)", transform: "none" }] },
  zoom: { label: "yakınlaş", frames: [{ opacity: 0, transform: "scale(.6)", borderRadius: "50%" }, { opacity: 1, transform: "none" }] },
}
const ITEMS = ["Keşfet", "Planla", "Paylaş", "Kutla", "Tekrarla", "Büyüt"]
const TONES = ["o", "b", "g", "p"]

export function ScrollCards() {
  let $fx = "rise"
  let $start = 0
  let $end = 45
  let $reverse = false
  let box: HTMLElement | undefined
  const cards: HTMLElement[] = []
  let stops: (() => void)[] = []
  const stop = () => { stops.forEach((s) => s()); stops = [] }

  // runs again when an option changes: the old timelines stop, new ones start (after the cards are drawn)
  effect(() => {
    const fx = FX[$fx]!, a = Math.min($start, $end - 5) / 100, b = Math.max($end, $start + 5) / 100, reverse = $reverse
    queueMicrotask(() => {
      stop()
      if (!box) return
      // reverse: the cards leave the same way as they scroll out at the top
      const frames = reverse ? [...fx.frames].reverse() : fx.frames
      const range: [number, number] = reverse ? [1 - b, 1 - a] : [a, b]
      // source: the scroll box (without it, the page); range: the part of the passage the keyframes play over
      stops = cards.map((card) => scrollTimeline(card, frames, { source: box, range }))
    })
  })
  onCleanup(stop)

  return <Stack gap={3}>
    <Segmented bind:value={$fx} aria-label="Efekt" options={Object.entries(FX).map(([value, f]) => ({ value, label: f.label }))} />
    <Stack direction="row" gap={3} wrap>
      <Field label={"Başlangıç: %" + $start}><Slider bind:value={$start} min={0} max={60} step={5} /></Field>
      <Field label={"Bitiş: %" + $end}><Slider bind:value={$end} min={10} max={100} step={5} /></Field>
    </Stack>
    <Toggle bind:value={$reverse} label="Çıkışta da" />
    <div class="box" tabindex="0" role="region" aria-label="Kaydırılabilir kartlar" ref={(el: HTMLElement) => { box = el }}>
      <p class="hint">Aşağı kaydır</p>
      {ITEMS.map((t, i) => <div class={"card t-" + TONES[i % 4]} ref={(el: HTMLElement) => { cards[i] = el }}>
        <strong>{t}</strong><span>{(i + 1) + ". adım"}</span>
      </div>)}
      <p class="hint">Son</p>
    </div>
  </Stack>
}
`
const TIMELINE_CSS = BOX_CSS + `.hint { margin: 0; text-align: center; color: var(--m-muted); font-size: var(--m-text-sm, .875rem); padding-block: var(--m-space-6); }
.card { display: grid; gap: var(--m-space-1); padding: var(--m-space-4); border-radius: var(--m-radius-3); min-block-size: 5rem; }
.card strong { font-size: var(--m-text-xl, 1.25rem); }
` + TONES_CSS

const PARALLAX_TSX = `import { effect, onCleanup } from "march"
import { parallaxLayers } from "march/motion"
import { Field, Slider, Stack } from "march/ui"

export function ParallaxScene() {
  let $strength = 160
  let box: HTMLElement | undefined
  let scene: HTMLElement | undefined
  let stop: (() => void) | undefined

  // a new strength binds the layers again
  effect(() => {
    const strength = $strength
    queueMicrotask(() => {
      stop?.()
      // every [data-depth] child moves at its own speed while the scene passes through the scroll box
      stop = scene && box ? parallaxLayers(scene, { source: box, strength }) : undefined
    })
  })
  onCleanup(() => stop?.())

  // a larger data-depth travels further; a negative one goes the other way
  return <Stack gap={3}>
    <Field label={"Güç: " + $strength + " px"}><Slider bind:value={$strength} min={0} max={400} step={10} /></Field>
    <div class="box" tabindex="0" role="region" aria-label="Parallax sahnesi" ref={(el: HTMLElement) => { box = el }}>
      <div class="pad" />
      <div class="scene" ref={(el: HTMLElement) => { scene = el }}>
        <span class="sun" data-depth="0.2" aria-hidden="true" />
        <span class="hill hill-1" data-depth="0.4" aria-hidden="true" />
        <span class="hill hill-2" data-depth="0.7" aria-hidden="true" />
        <strong class="title" data-depth="-0.4">HADİ Dağ</strong>
        <span class="hill hill-3" data-depth="1" aria-hidden="true" />
      </div>
      <div class="pad" />
    </div>
  </Stack>
}
`
const PARALLAX_CSS = BOX_CSS + `.pad { block-size: 12rem; }
.scene { position: relative; overflow: hidden; block-size: 16rem; border-radius: var(--m-radius-3); background: linear-gradient(180deg, var(--m-brand-purple), var(--m-brand-orange)); }
.sun { position: absolute; inset-block-start: 22%; inset-inline-start: 50%; inline-size: 4.5rem; aspect-ratio: 1; margin-inline-start: -2.25rem; border-radius: 50%; background: var(--m-surface); opacity: .9; }
.hill { position: absolute; inset-block-end: -2rem; inline-size: 60%; aspect-ratio: 1; }
.hill-1 { inset-inline-start: -10%; background: color-mix(in oklab, var(--m-brand-purple) 75%, var(--m-text)); clip-path: polygon(50% 30%, 100% 100%, 0 100%); }
.hill-2 { inset-inline-end: -12%; background: color-mix(in oklab, var(--m-brand-blue) 70%, var(--m-text)); clip-path: polygon(50% 40%, 100% 100%, 0 100%); }
.hill-3 { inset-inline-start: 20%; inline-size: 80%; inset-block-end: -5rem; background: var(--m-brand-green); clip-path: polygon(50% 55%, 100% 100%, 0 100%); }
.title { position: absolute; inset-block-start: 45%; inset-inline: 0; text-align: center; font-size: var(--m-text-2xl, 1.5rem); color: var(--m-on-brand-purple); }
`

const STICKY_TSX = `import { effect, onCleanup } from "march"
import { stickyReveal } from "march/motion"
import { Segmented, Stack } from "march/ui"

const STEPS = [
  { t: "Fikir", d: "Bir taslakla başla.", tone: "o" },
  { t: "Tasarım", d: "Renkleri ve akışı seç.", tone: "b" },
  { t: "Yapım", d: "Bileşenleri birleştir.", tone: "g" },
  { t: "Yayın", d: "Dünyaya göster.", tone: "p" },
]

export function StickyStage() {
  let $steps = 4
  let $active = 0
  let box: HTMLElement | undefined
  let section: HTMLElement | undefined
  let stop: (() => void) | undefined

  // the section is drawn again for a new step count, then bound again
  effect(() => {
    void $steps
    queueMicrotask(() => {
      stop?.()
      // the stage stays in place while the tall section scrolls by; onStep gets the active step
      stop = section && box ? stickyReveal(section, { source: box, onStep: (i) => { $active = i } }) : undefined
    })
  })
  onCleanup(() => stop?.())

  // a section n boxes tall; stickyReveal also sets --m-scroll (0..1) on it, which fills the bar.
  // The active step is announced to screen readers too (aria-live).
  return <Stack gap={3}>
    <Segmented bind:value={$steps} aria-label="Adım" options={[{ value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }]} />
    <div class="box" tabindex="0" role="region" aria-label="Yapışkan sahne" ref={(el: HTMLElement) => { box = el }}>
      {() => {
        const n = $steps
        return <section class="sticky" style={{ "--n": String(n) }} ref={(el: HTMLElement) => { section = el }}>
          <div class="stage">
            <div class="bar" aria-hidden="true" />
            {STEPS.slice(0, n).map((s, i) => <article data-step class={"step t-" + s.tone} aria-hidden={() => String($active !== i)}>
              <span>{(i + 1) + " / " + n}</span><strong>{s.t}</strong><p>{s.d}</p>
            </article>)}
            <p class="m-sr-only" aria-live="polite">{() => ($active + 1) + ". adım: " + (STEPS[$active]?.t ?? "")}</p>
          </div>
        </section>
      }}
    </div>
  </Stack>
}
`
const STICKY_CSS = `.box { block-size: 18rem; overflow: auto; overscroll-behavior: contain; border-radius: var(--m-radius-3); background: var(--m-surface-2, var(--m-bg-subtle)); }
.box:focus-visible { outline: 2px solid var(--m-accent, var(--m-primary)); outline-offset: 2px; }
.sticky { block-size: calc(var(--n, 4) * 18rem); }
.stage { position: sticky; inset-block-start: 0; block-size: 18rem; display: grid; place-items: center; padding: var(--m-space-4); box-sizing: border-box; }
.bar { position: absolute; inset-block-start: 0; inset-inline: 0; block-size: 4px; background: var(--m-brand-orange); transform-origin: left; transform: scaleX(var(--m-scroll, 0)); }
[dir="rtl"] .bar { transform-origin: right; }
.step { grid-area: 1 / 1; display: grid; gap: var(--m-space-1); inline-size: min(100%, 22rem); padding: var(--m-space-5); border-radius: var(--m-radius-4, 1rem); box-shadow: var(--m-shadow-2); }
.step strong { font-size: var(--m-text-2xl, 1.5rem); }
.step p { margin: 0; }
` + TONES_CSS

const INDICATOR_TSX = `import { effect, onCleanup } from "march"
import { scrollIndicator } from "march/motion"
import { Stack, Toggle } from "march/ui"

const SECTIONS = ["HADİ bahar bülteni", "Bu sezon bahçede neler var?", "Tohumdan fideye", "Sulama saatleri", "Hasat günü", "Kış hazırlığı"]

export function ReadingProgress() {
  let $vertical = false
  let article: HTMLElement | undefined
  let bar: HTMLElement | undefined
  let stop: (() => void) | undefined

  effect(() => {
    const vertical = $vertical
    queueMicrotask(() => {
      stop?.()
      // the bar fills as the article scrolls (from the inline start; from the right in right-to-left text)
      stop = bar && article ? scrollIndicator(bar, { source: article, vertical }) : undefined
    })
  })
  onCleanup(() => stop?.())

  return <Stack gap={3}>
    <Toggle bind:value={$vertical} label="Dikey" />
    <div class="read" class:vertical={$vertical}>
      <div class="track" aria-hidden="true"><div class="fill" ref={(el: HTMLElement) => { bar = el }} /></div>
      <article class="box" tabindex="0" aria-label="Örnek yazı" ref={(el: HTMLElement) => { article = el }}>
        {SECTIONS.map((h, i) => <section>
          <h3>{h}</h3>
          <p>{"Bölüm " + (i + 1) + ": çubuk kaydırdıkça dolar, başa dönünce boşalır. Okunan kısım hep görünür."}</p>
        </section>)}
      </article>
    </div>
  </Stack>
}
`
const INDICATOR_CSS = BOX_CSS + `.read { display: grid; gap: var(--m-space-2); inline-size: 100%; }
.read.vertical { grid-template-columns: 6px 1fr; }
.track { block-size: 6px; border-radius: 999px; background: var(--m-border); overflow: hidden; }
.vertical .track { block-size: auto; inline-size: 6px; }
.fill { inline-size: 100%; block-size: 100%; background: var(--m-brand-orange); }
.box h3 { margin: 0 0 var(--m-space-1); font-size: var(--m-text-lg, 1.125rem); }
.box p { margin: 0 0 var(--m-space-4); color: var(--m-muted); }
`

export default function MotionScroll() {
  document.title = "Kaydırma animasyonları · MarchJS"

  return <Section kicker="Hareket" title="Kaydırma animasyonları" lead="Kaydırma konumu bir zaman çizelgesini sürer: her kare motorun keyframe'i, aynı eğri ve stagger ile. Parallax katmanları farklı hızda kayar, yapışkan sahne adım adım değişir, ilerleme çubuğu yazı yönüne göre dolar. Duraklatınca donar; hareketi azalt tercihinde parallax durur.">
    <CodePanel id="zaman-cizelgesi" step={1} title="Kaydırma zaman çizelgesi" text={<p>Kartlar kutu içinde göründükçe keyframe'leri kaydırmayla ilerler: <code>scrollTimeline(kart, kareler, {"{ source, range }"})</code>. <code>source</code> kaydırılan kutudur (verilmezse sayfa); <code>range</code>, geçişin kaydırmanın hangi bölümünde olacağını seçer. "Çıkışta da" açıkken kartlar üstten çıkarken aynı yoldan geri gider.</p>}>
      <div class="cp-tall"><ExampleIde label="Kaydırma zaman çizelgesi" files={[{ name: "ScrollCards.tsx", code: TIMELINE_TSX }, { name: "cards.css", code: TIMELINE_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="parallax" step={2} title="Parallax katmanları" text={<p><code>parallaxLayers(sahne, {"{ strength }"})</code>, sahne kutudan geçerken her <code>data-depth</code> katmanını kendi hızında kaydırır: değeri büyük olan daha çok yol alır, eksi değerler ters yöne gider. Hareketi azalt tercihinde katmanlar yerinde kalır.</p>}>
      <div class="cp-tall"><ExampleIde label="Parallax katmanları" files={[{ name: "ParallaxScene.tsx", code: PARALLAX_TSX }, { name: "scene.css", code: PARALLAX_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="yapiskan" step={3} title="Yapışkan sahne" text={<p>Uzun bölüm kaydıkça yapışkan sahne yerinde kalır, <code>data-step</code> adımları sırayla gelir ve gider. <code>stickyReveal</code> etkin adımı <code>onStep</code> ile bildirir (burada ekran okuyucuya da duyurulur) ve bölüme <code>--m-scroll</code> (0..1) yazar; üstteki çubuk onunla dolar.</p>}>
      <div class="cp-tall"><ExampleIde label="Yapışkan sahne" files={[{ name: "StickyStage.tsx", code: STICKY_TSX }, { name: "sticky.css", code: STICKY_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="ilerleme" step={4} title="İlerleme" text={<p><code>scrollIndicator(çubuk, {"{ source }"})</code> kaydırma ilerlemesiyle bir çubuğu doldurur; yatayda yazı yönünün başından (sağdan sola yazımda sağdan), <code>vertical</code> ile yukarıdan. Bilgi taşıdığı için hareketi azalt tercihinde de çalışır.</p>}>
      <div class="cp-tall"><ExampleIde label="İlerleme" files={[{ name: "ReadingProgress.tsx", code: INDICATOR_TSX }, { name: "progress.css", code: INDICATOR_CSS }]} /></div>
    </CodePanel>
  </Section>
}
