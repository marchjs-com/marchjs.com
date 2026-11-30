// Motion › Text animations: every march/motion/text export, each family in MarchIDE's example layout (the preview and
// the code that builds it): the global motion controls, a playground for the shared options, then one grid of live
// cards per family. Cards play when they scroll into view; everything follows the global motion controls.
import { TEXT_ANIMATIONS } from "march/motion/text/meta";
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

const CONTROL_TSX = `import { effect, onCleanup } from "march"
import { motion } from "march/motion"
import { wave, rise, type TextAnimation } from "march/motion/text"
import { Button, Field, Segmented, Slider, Stack } from "march/ui"

// one engine for every text animation: its settings (speed, reduced motion) and pause reach all of them at once
export function MotionControls() {
  const s = motion.settings()
  let $speed = s.speed
  let $reduce: string = s.reduce
  effect(() => { motion.config({ speed: $speed, reduce: $reduce as "system" }) })
  let loop: TextAnimation | null = null
  let enter: TextAnimation | null = null
  let el: HTMLElement | undefined
  const replay = () => { if (el) enter = rise(el) }
  onCleanup(() => { loop?.stop(); enter?.stop() })
  return <Stack gap={3}>
    <div class="control">
      <Field label={() => 'Global hız: ' + $speed.toFixed(2) + '×'}><Slider bind:value={$speed} min={0.1} max={3} step={0.05} /></Field>
      <Field label="Hareketi azalt"><Segmented bind:value={$reduce} options={[{ value: 'system', label: 'Sistem' }, { value: 'reduce', label: 'Azalt' }, { value: 'full', label: 'Tam' }]} /></Field>
      <Button variant={motion.paused() ? 'primary' : 'secondary'} on:click={() => motion.togglePause()}>{() => motion.paused() ? 'Tümünü sürdür' : 'Tümünü durdur'}</Button>
    </div>
    <div class="stage">
      <span class="text" ref={(e: HTMLElement) => { loop = wave(e) }}>Dalga dalga</span>
      <span class="text" ref={(e: HTMLElement) => { el = e; queueMicrotask(replay) }}>Yükselen harfler</span>
    </div>
    <Button variant="ghost" on:click={replay}>Girişi tekrar oynat</Button>
  </Stack>
}
`
const CONTROL_CSS = `.control { display: flex; flex-wrap: wrap; align-items: end; gap: var(--m-space-3); min-width: 0; }
.control > .m-field { flex: 1 1 14rem; min-width: 0; }
.stage { display: grid; place-items: center; gap: var(--m-space-2); padding: var(--m-space-4); border-radius: var(--m-radius-3); background: var(--m-surface-2); overflow: hidden; }
.text { font-size: 1.6rem; font-weight: 800; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
`

const LAB_TSX = `import { effect, onCleanup, untrack } from "march"
import * as TX from "march/motion/text"
import { TEXT_ANIMATIONS, type TextFamily, type TextOptionKey } from "march/motion/text/meta"
import { ease } from "march/motion"
import { Button, CodeView, Field, Segmented, Select, Slider, Tabs, TextInput } from "march/ui"

// every text animation is its own export with the same shape: (el, options?) => TextAnimation
type Run = (el: HTMLElement, o?: Record<string, unknown>) => TX.TextAnimation
const RUN = TX as unknown as Record<string, Run>

const FAMILY: Record<TextFamily, string> = {
  enter: 'Giriş ve çıkış', loop: 'Döngüler', decorate: 'Süslemeler', content: 'Metin değişimi', interactive: 'Etkileşimli',
}
const EASINGS = ['out', 'in-out', 'expo', 'back', 'linear', 'spring-wobbly', 'bounce', 'elastic', 'steps(5, end)']
const UNITS = [{ value: 'char', label: 'Harf' }, { value: 'word', label: 'Kelime' }, { value: 'line', label: 'Satır' }]
const DEFAULT_TEXT = 'Merhaba, hareketli dünya!'
// a good starting duration per family (a typewriter needs longer than a fade)
const FAMILY_MS: Record<TextFamily, number> = { enter: 600, loop: 800, decorate: 900, content: 1800, interactive: 600 }

interface CurveProps { name: string }
/** A small curve of an easing. */
function Curve(props: CurveProps) {
  const f = ease(props.name)
  const pts = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return (4 + t * 52).toFixed(1) + ',' + (46 - f(t) * 32).toFixed(1) }).join(' ')
  return <svg class="curve" viewBox="0 0 60 56" aria-hidden="true"><polyline points={pts} /></svg>
}

export function TextLab() {
  let $name = 'rise'
  let $text = DEFAULT_TEXT
  let $by = 'char'
  let $duration = 600
  let $each = 30
  let $easing = 'expo'
  const meta = () => TEXT_ANIMATIONS.find((a) => a.name === $name) ?? TEXT_ANIMATIONS[0]!
  // an option shows only where the chosen animation reads it
  const has = (k: TextOptionKey) => meta().options.includes(k)
  const opts = (): Record<string, unknown> => {
    const o: Record<string, unknown> = {}
    if (has('by')) o.by = $by
    if (has('duration')) o.duration = $duration
    if (has('stagger')) o.stagger = $each
    if (has('easing')) o.easing = $easing
    return o
  }
  let el: HTMLElement | undefined
  let cur: TX.TextAnimation | null = null
  const run = (o: Record<string, unknown>, t: string) => untrack(() => {
    if (!el) return
    cur?.stop()
    el.textContent = t
    cur = RUN[$name]!(el, o)
  })
  const play = (out = false) => run(out ? { ...opts(), out: true } : opts(), $text)
  // a cycle needs "|" between its words: switching to one brings its sample, switching away the plain text
  effect(() => { const m = meta(); untrack(() => { $duration = FAMILY_MS[m.family]; if (m.sample) $text = m.sample; else if (TEXT_ANIMATIONS.some((a) => a.sample === $text)) $text = DEFAULT_TEXT }) })
  // any change plays it again
  effect(() => { run(opts(), $text) })
  onCleanup(() => cur?.stop())
  const code = () => {
    const body = Object.entries(opts()).map(([k, v]) => k + ': ' + JSON.stringify(v)).join(', ')
    return 'import { ' + $name + ' } from "march/motion/text";\\n\\nconst el = document.querySelector("h1")!;\\nconst a = ' + $name + '(el' + (body ? ', { ' + body + ' }' : '') + ');\\n// a.replay(); a.stop(); a.playback.pause(); await a.finished;'
  }
  const preview = <div class="lab">
    <div class="controls">
      <Field label="Animasyon"><Select bind:value={$name} placeholder={false} options={TEXT_ANIMATIONS.map((a) => ({ value: a.name, label: a.name }))} /></Field>
      <Field label="Metin"><TextInput bind:value={$text} /></Field>
      {() => has('by') ? <Field label="Bölme birimi"><Segmented bind:value={$by} options={UNITS} /></Field> : null}
      {() => has('duration') ? <Field label="Süre"><Slider bind:value={$duration} min={100} max={3000} step={50} format={(v: number) => v + ' ms'} /></Field> : null}
      {() => has('stagger') ? <Field label="Stagger"><Slider bind:value={$each} min={0} max={300} step={5} format={(v: number) => v + ' ms'} /></Field> : null}
      {() => has('easing') ? <div class="easing">
        <Field label="Easing"><Select bind:value={$easing} placeholder={false} options={EASINGS} /></Field>
        {() => <Curve name={$easing} />}
      </div> : null}
    </div>
    <div class="stage"><span class="text" ref={(e: HTMLElement) => { el = e; queueMicrotask(() => play()) }}>{DEFAULT_TEXT}</span></div>
    <div class="row">
      <Button variant="primary" on:click={() => play()}>Tekrar oynat</Button>
      {() => meta().family === 'enter' ? <Button variant="secondary" on:click={() => play(true)}>Çıkış olarak oynat</Button> : null}
      <span class="meta">{() => FAMILY[meta().family]}</span>
    </div>
  </div>
  return <Tabs label="Playground" tabs={[
    { id: 'on', label: 'Önizleme', content: preview },
    { id: 'code', label: 'Kod', content: () => <CodeView code={code} lang="ts" /> },
  ]} />
}
`
const LAB_CSS = `.lab { display: grid; gap: var(--m-space-3); min-width: 0; }
.controls { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr)); align-items: end; gap: var(--m-space-3); min-width: 0; }
.easing { display: flex; align-items: end; gap: var(--m-space-2); min-width: 0; }
.easing > .m-field { flex: 1 1 auto; min-width: 0; }
.curve { flex: none; inline-size: 3rem; block-size: 2.8rem; overflow: visible; }
.curve polyline { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.stage { display: grid; place-items: center; min-block-size: 10rem; padding: var(--m-space-4); border-radius: var(--m-radius-3); background: var(--m-surface-2); overflow: hidden; }
.text { max-inline-size: 100%; font-size: clamp(1.5rem, 4vw, 2.6rem); font-weight: 800; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-width: 0; }
.meta { margin-inline-start: auto; font-size: .85rem; color: var(--m-muted); }
`

/** A family's example: its descriptions, a card per animation (plays when it scrolls into view) and the grid. */
const familyTsx = (fn: string, family: string, desc: string, pointer: boolean) => `import { onCleanup } from "march"
import * as TX from "march/motion/text"
import { TEXT_ANIMATIONS, type TextAnimMeta } from "march/motion/text/meta"
import { inView } from "march/motion"${pointer ? "" : `
import { Button } from "march/ui"`}

// every text animation is its own export: (el, options?) => TextAnimation; only the ones you import are bundled
type Run = (el: HTMLElement) => TX.TextAnimation
const RUN = TX as unknown as Record<string, Run>

const DESC: Record<string, string> = {
${desc}
}

interface CardProps { m: TextAnimMeta }
/** One animation: name, description, live preview, ${pointer ? "a hint" : "replay"}. */
function Card(props: CardProps) {
  const m = props.m
  let el: HTMLElement | undefined
  let cur: TX.TextAnimation | null = null
  let off: (() => void) | null = null
  const play = () => { if (el) cur = RUN[m.name]!(el) }
  onCleanup(() => { off?.(); cur?.stop() })
  return <article class="card">
    <code class="name">{m.name}</code>
    <p class="desc">{DESC[m.name]}</p>
    <div class="stage">
      <span class="text" ref={(e: HTMLElement) => { el = e; off = inView(e, { threshold: 0.3, enter: play }) }}>{m.sample ?? 'March'}</span>
    </div>
    <footer class="foot">
      <code class="snippet">{m.name + '(el)'}</code>
      ${pointer ? `<span class="hint">İşaretçiyi yaklaştır</span>` : `<Button size="sm" variant="ghost" on:click={play} aria-label={m.name + ': tekrar oynat'}>Tekrar oynat</Button>`}
    </footer>
  </article>
}

export function ${fn}() {
  return <div class="grid">{TEXT_ANIMATIONS.filter((a) => a.family === '${family}').map((m) => <Card m={m} />)}</div>
}
`
const CARDS_CSS = `/* equal-height cards, no overflow at any width; each stage clips its own motion */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr)); grid-auto-rows: 1fr; gap: var(--m-space-3); min-width: 0; }
.card { display: flex; flex-direction: column; gap: var(--m-space-2); min-width: 0; padding: var(--m-space-3); border: 1px solid var(--m-border); border-radius: var(--m-radius-3); background: var(--m-surface); }
.name { font-weight: 600; overflow-wrap: anywhere; }
.desc { flex: 1 1 auto; margin: 0; min-block-size: 2.6em; font-size: .85rem; color: var(--m-muted); }
.stage { display: grid; place-items: center; block-size: 5.5rem; padding-inline: var(--m-space-2); border-radius: var(--m-radius-2); background: var(--m-surface-2); overflow: hidden; }
.text { max-inline-size: 100%; font-size: 1.4rem; font-weight: 700; line-height: 1.2; text-align: center; overflow-wrap: anywhere; }
.foot { display: flex; align-items: center; justify-content: space-between; gap: var(--m-space-2); min-width: 0; min-block-size: 2rem; }
.snippet { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .75rem; color: var(--m-muted); }
.hint { font-size: .75rem; color: var(--m-muted); }
`

const ENTER_TSX = familyTsx("EnterAnimations", "enter", `  fade: 'Harfler sırayla belirir.', dissolve: 'Harfler rastgele sırayla, titreyerek çözülür.', blurIn: 'Kelimeler bulanıklıktan netleşir.',
  rise: 'Harfler aşağıdan yükselir.', drop: 'Harfler yukarıdan düşer.', slideIn: 'Harfler okuma yönünde kayar (RTL\\'de aynalanır).',
  pop: 'Harfler küçük bir taşmayla patlar.', zoomIn: 'Harfler büyükten yerine küçülür.', flip: 'Harfler 3B olarak aşağı döner.',
  rotateIn: 'Harfler yarım turdan dönerek gelir.', swing: 'Harfler kancadaki tabela gibi sallanarak iner.', elastic: 'Harfler elastik yayla gerilir.',
  bounceIn: 'Harfler düşüp taban çizgisinde zıplar.', tilt: 'Kelimeler yandan 3B eğilerek gelir.', perspective: 'Kelimeler derinlikten öne çıkar.',
  skewIn: 'Harfler öne eğik kayar.', splitReveal: 'Harfler sırayla üstten ve alttan gelir.', maskReveal: 'Kelimeler bir maskenin içinden yükselir.',
  wipe: 'Satırlar okuma yönünde silinerek açılır.', cascade: 'Harfler dönerek yukarıdan dökülür.', spin: 'Harfler dikey eksende tam tur atar.',
  jelly: 'Harfler jöle gibi esner.', trackIn: 'Geniş harf aralığı odaklanarak toplanır.', implode: 'Dağınık harfler uçup birleşir.',
  explode: 'Harfler patlayıp kaybolur (çıkış).', inkBleed: 'Kelimeler ortadan dışa mürekkep gibi yayılır.', pixelate: 'Harfler kaba adımlarla netleşir.',
  glitch: 'Dijital bozulma: harfler sıçrar, renk kanallarına ayrılır.', shake: 'Kelimeler sağa sola sarsılır.',`, false);
const LOOP_TSX = familyTsx("LoopAnimations", "loop", `  wave: 'Harfler dalga gibi inip kalkar.', bounce: 'Harfler sırayla zıplar.', jitter: 'Harfler sinirli sinirli titrer.',
  float: 'Kelimeler su altındaymış gibi süzülür.', pulse: 'Harfler sırayla şişip söner.', rainbow: 'Harfler gökkuşağı renklerinde döner.',
  neon: 'Titreyen neon tabela.', breathe: 'Harf aralığı nefes alır.', glow: 'Metnin arkasında yumuşak bir ışık nabız gibi atar.',
  shimmer: 'Metnin üstünden ışık bandı geçer.',`, false);
const DECORATE_TSX = familyTsx("DecorateAnimations", "decorate", `  highlight: 'Fosforlu kalem satırları işaretler.', underline: 'Alt çizgi kendini çizer.', strike: 'Metnin üstü çizilir.',
  gradientSweep: 'Bir renk bandı metnin üstünden bir kez geçer.', strokeDraw: 'Harf konturları kalemle çizilir, sonra dolar (SVG).',`, false);
const CONTENT_TSX = familyTsx("ContentAnimations", "content", `  typewriter: 'Daktilo: imleçle harf harf yazar.', typeLoop: 'Bir kelime yazar, siler, sonrakini yazar.', scramble: 'Rastgele karakterler sırayla yerine oturur.',
  decode: 'İkili sayılar rastgele sırayla çözülür.', matrix: 'Yeşil glifler yağıp metne dönüşür.', splitFlap: 'Havalimanı panosu: her harf alfabede döner.',
  counter: 'Metindeki sayıya, yerel biçimde sayar.', odometer: 'Her rakam sayaç çarkı gibi döner.', wordCycle: 'Kelimeler alttan girip üstten çıkar.',
  morph: 'Metinler bulanıklıkla birbirine erir.',`, false);
const INTERACTIVE_TSX = familyTsx("InteractiveAnimations", "interactive", `  magnetic: 'Harfler işaretçiye doğru eğilir.', repel: 'Harfler işaretçiden kaçar.',`, true);

export default function TextMotion() {
  return <Section kicker="Hareket" title="Metin animasyonları" lead={`${TEXT_ANIMATIONS.length} metin animasyonu, her biri ayrı dışa aktarım: yalnız kullandığın derlenir. Hepsi tek hareket motorunda çalışır; global hız, “Tümünü durdur” ve azaltılmış hareket hepsine uyar. Metin erişilebilir kalır: ekran okuyucu parçaları değil, metni duyar; Türkçe harfler, emoji ve sağdan sola yazı bozulmaz.`}>
    <CodePanel id="denetim" step={1} title="Genel denetim" text={<p>Bütün metin animasyonları tek hareket motorunda çalışır: <code>motion.config</code> ile verilen global hız ve azaltılmış hareket, <code>motion.togglePause()</code> ile tümünü durdurma hepsine birden uyar. Hızı değiştir, durdur ya da hareketi azalt; alttaki döngü ve giriş hemen uyar.</p>}>
      <ExampleIde label="Genel denetim" files={[{ name: "MotionControls.tsx", code: CONTROL_TSX }, { name: "control.css", code: CONTROL_CSS }]} />
    </CodePanel>
    <CodePanel id="playground" step={2} title="Playground" text={<p>Bir animasyon seç, metni ve ortak seçenekleri (bölme birimi, süre, stagger, easing) değiştir; her değişiklikte animasyon yeniden oynar. Bir seçenek yalnız seçilen animasyon onu okuyorsa görünür; Kod sekmesi seçimin çağrısını gösterir.</p>}>
      <div class="cp-tall"><ExampleIde label="Metin animasyonu playground" files={[{ name: "TextLab.tsx", code: LAB_TSX }, { name: "lab.css", code: LAB_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="giris-cikis" step={3} title="Giriş ve çıkış" text={<p>Metin harf, kelime ya da satır parçalarına bölünür ve parçalar sırayla girer. Hepsi <code>{"{ out: true }"}</code> ile çıkış olarak da oynar. Her kart göründüğünde oynar, düğmeyle tekrar oynatılır.</p>}>
      <div class="cp-tall"><ExampleIde label="Giriş ve çıkış animasyonları" files={[{ name: "EnterAnimations.tsx", code: ENTER_TSX }, { name: "cards.css", code: CARDS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="donguler" step={4} title="Döngüler" text={<p>Sürekli efektler: ekran dışında ve “Tümünü durdur” ile durur, azaltılmış harekette sabit kalır.</p>}>
      <div class="cp-tall"><ExampleIde label="Döngü animasyonları" files={[{ name: "LoopAnimations.tsx", code: LOOP_TSX }, { name: "cards.css", code: CARDS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="suslemeler" step={5} title="Süslemeler" text={<p>Metnin üstüne çizilen işaretler: fosforlu kalem, alt çizgi, üstü çizili, renk süpürmesi ve SVG kontur. Süre, stagger ve easing ile ayarlanır.</p>}>
      <ExampleIde label="Süsleme animasyonları" files={[{ name: "DecorateAnimations.tsx", code: DECORATE_TSX }, { name: "cards.css", code: CARDS_CSS }]} />
    </CodePanel>
    <CodePanel id="metin-degisimi" step={6} title="Metin değişimi" text={<p>Görünen karakterler değişir: daktilo, karıştırma, pano, sayaç, kelime döngüsü. Ekran okuyucu her zaman gerçek metni duyar; döngülerde kelimeler <code>|</code> ile ayrılır.</p>}>
      <div class="cp-tall"><ExampleIde label="Metin değişimi animasyonları" files={[{ name: "ContentAnimations.tsx", code: CONTENT_TSX }, { name: "cards.css", code: CARDS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="etkilesimli" step={7} title="Etkileşimli" text={<p>Harfler işaretçiye tepki verir: <code>magnetic</code> ile ona doğru eğilir, <code>repel</code> ile ondan kaçar. Azaltılmış harekette kıpırdamaz.</p>}>
      <ExampleIde label="Etkileşimli metin animasyonları" files={[{ name: "InteractiveAnimations.tsx", code: INTERACTIVE_TSX }, { name: "cards.css", code: CARDS_CSS }]} />
    </CodePanel>
  </Section>
}
