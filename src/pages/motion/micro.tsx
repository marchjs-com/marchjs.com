// Motion › Micro-interactions: ripple, magnetic pull, tilt + hover parallax, spring press and a button that morphs
// through loading / success / error (confetti from march/fx on success), each in MarchIDE's example layout (the preview
// and the code that draws it). All on the motion engine.
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// the row the controls of every example sit in
const BASE_CSS = `.micro { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--m-space-4); padding: var(--m-space-4); }
.micro .t-o { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.micro .t-b { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.micro .t-g { background: var(--m-brand-green); color: var(--m-on-brand-green); }
`

const RIPPLE_TSX = `import { ripple } from "march/motion"
import { Button, Field, Slider, Stack, Toggle } from "march/ui"

export function Ripple() {
  let $dur = 650
  let $ink = 22
  let $center = false
  return <Stack gap={4}>
    {/* an action is applied once per element: the row is drawn again when an option changes */}
    {() => { const o = { duration: $dur, center: $center, opacity: $ink / 100 }; return <div class="micro">
      <Button variant="primary" use:ripple={o}>Kaydet</Button>
      <Button variant="secondary" use:ripple={o}>Paylaş</Button>
      <div class="ripple-card" tabindex="0" role="button" use:ripple={o}><strong>HADİ</strong><span>Karta bas</span></div>
    </div> }}
    <Stack direction="row" gap={4} align="center" wrap>
      <Field label="Süre"><Slider bind:value={$dur} min={300} max={1500} step={50} format={(v: number) => v + " ms"} /></Field>
      <Field label="Yoğunluk"><Slider bind:value={$ink} min={8} max={50} format={(v: number) => v + "%"} /></Field>
      <Toggle bind:value={$center} label="Ortadan" />
    </Stack>
  </Stack>
}
`
const RIPPLE_CSS = `${BASE_CSS}.ripple-card { display: grid; gap: var(--m-space-1); min-inline-size: 10rem; padding: var(--m-space-4); border-radius: var(--m-radius-3);
  background: var(--m-brand-purple); color: var(--m-on-brand-purple); cursor: pointer; user-select: none; }
.ripple-card:focus-visible { outline: 2px solid var(--m-accent, var(--m-primary)); outline-offset: 3px; }
`

const MAGNET_TSX = `import { magnet } from "march/motion"
import { heart, star, send } from "march/icons"
import { Field, IconButton, Slider, Stack } from "march/ui"

const BUTTONS = [{ icon: heart, label: "Beğen", tone: "o" }, { icon: star, label: "Yıldızla", tone: "b" }, { icon: send, label: "Gönder", tone: "g" }]

export function Magnet() {
  let $pull = 30
  return <Stack gap={4}>
    {() => { const o = { strength: $pull / 100 }; return <div class="micro">
      {BUTTONS.map((b) => <IconButton icon={b.icon} label={b.label} class={"magnet t-" + b.tone} use:magnet={o} />)}
    </div> }}
    <Field label="Çekim"><Slider bind:value={$pull} min={5} max={60} format={(v: number) => v + "%"} /></Field>
  </Stack>
}
`
const MAGNET_CSS = `${BASE_CSS}.micro .magnet { display: grid; place-items: center; inline-size: 4.5rem; block-size: 4.5rem; border: 0; border-radius: 50%; box-shadow: var(--m-shadow-2); }
.micro .magnet svg { inline-size: 1.6rem; block-size: 1.6rem; }
.micro .magnet:focus-visible { outline: 2px solid var(--m-accent, var(--m-primary)); outline-offset: 3px; }
`

const PARALLAX_TSX = `import { hoverParallax } from "march/motion"
import { Icon, sparkles } from "march/icons"
import { Field, Slider, Stack } from "march/ui"

export function TiltParallax() {
  let $depth = 16
  let $tilt = 8
  return <Stack gap={4} align="center">
    {/* data-depth: how far a layer moves (deeper layers move more) */}
    {() => { const o = { depth: $depth, tilt: $tilt }; return <div class="plx" use:hoverParallax={o}>
      <span class="sun" data-depth="0.3" aria-hidden="true" />
      <span class="hill h1" data-depth="0.5" aria-hidden="true" />
      <span class="hill h2" data-depth="0.8" aria-hidden="true" />
      <div class="text" data-depth="1.2"><strong>HADİ Doğa</strong><span>İmleci kartın üstünde gezdir</span></div>
      <span class="spark" data-depth="1.6" aria-hidden="true"><Icon of={sparkles} size="lg" /></span>
    </div> }}
    <Stack direction="row" gap={4} wrap>
      <Field label="Derinlik"><Slider bind:value={$depth} min={0} max={40} format={(v: number) => v + " px"} /></Field>
      <Field label="Eğim"><Slider bind:value={$tilt} min={0} max={20} format={(v: number) => v + "°"} /></Field>
    </Stack>
  </Stack>
}
`
const PARALLAX_CSS = `.plx { position: relative; overflow: hidden; inline-size: min(100%, 30rem); aspect-ratio: 16 / 9; border-radius: var(--m-radius-4, 1rem);
  background: linear-gradient(180deg, var(--m-brand-blue), color-mix(in oklab, var(--m-brand-blue) 40%, var(--m-brand-purple))); box-shadow: var(--m-shadow-2); }
.sun { position: absolute; inset-block-start: 14%; inset-inline-end: 16%; inline-size: 18%; aspect-ratio: 1; border-radius: 50%; background: var(--m-brand-orange); }
.hill { position: absolute; inset-inline: -10%; border-radius: 50% 50% 0 0; }
.h1 { inset-block-end: -30%; block-size: 70%; background: color-mix(in oklab, var(--m-brand-green) 70%, var(--m-brand-blue)); }
.h2 { inset-block-end: -45%; block-size: 70%; inset-inline: 20% -30%; background: var(--m-brand-green); }
.text { position: absolute; inset-block-end: 10%; inset-inline-start: 7%; display: grid; color: var(--m-on-brand-green); }
.text strong { font-size: var(--m-text-2xl, 1.5rem); }
.spark { position: absolute; inset-block-start: 12%; inset-inline-start: 10%; color: var(--m-on-brand-blue); }
`

const PRESS_TSX = `import { press } from "march/motion"
import { Button, Field, Segmented, Slider, Stack } from "march/ui"

const EASINGS = [{ value: "spring-wobbly", label: "esnek" }, { value: "spring", label: "yay" }, { value: "spring-snappy", label: "çevik" }, { value: "back", label: "geri" }]

export function SpringPress() {
  let $scale = 92
  let $ease = "spring-wobbly"
  return <Stack gap={4}>
    {() => { const o = { scale: $scale / 100, easing: $ease }; return <div class="micro">
      <Button class="press t-o" use:press={o}>Bas</Button>
      <Button class="press ghost" use:press={o}>Tut ve bırak</Button>
    </div> }}
    <Stack direction="row" gap={4} align="center" wrap>
      <Field label="Basınca"><Slider bind:value={$scale} min={80} max={98} format={(v: number) => v + "%"} /></Field>
      <Field label="Yay"><Segmented bind:value={$ease} aria-label="Yay" options={EASINGS} /></Field>
    </Stack>
  </Stack>
}
`
const PRESS_CSS = `${BASE_CSS}.micro .press { min-inline-size: 7rem; block-size: auto; padding: var(--m-space-3) var(--m-space-5); border: 0; border-radius: 999px; font-weight: 600; user-select: none; }
.micro .press.ghost { background: var(--m-surface); color: var(--m-text); border: 2px solid var(--m-brand-orange); }
`

const MORPH_TSX = `import { onCleanup, If } from "march"
import { stateMorph, type ButtonState } from "march/motion"
import { Button, Field, Segmented, Slider, Stack, Toggle } from "march/ui"

export function StateMorph() {
  let $result = "success"
  let $confetti = true
  let $wait = 1200
  let $state: ButtonState = "idle"
  let saveBtn: HTMLElement | undefined
  const timers: ReturnType<typeof setTimeout>[] = []
  onCleanup(() => timers.forEach(clearTimeout))
  // the button narrows to a circle and spins; then draws a tick or a cross (an error shakes), confetti on success;
  // the screen reader is told each state
  const go = (s: ButtonState) => {
    $state = s
    if (saveBtn) stateMorph(saveBtn, s, { confetti: $confetti, labels: { loading: "Kaydediliyor", success: "Kaydedildi", error: "Kaydedilemedi" } })
  }
  const save = () => {
    if ($state !== "idle") return
    go("loading")
    timers.push(setTimeout(() => {
      go($result as ButtonState)
      timers.push(setTimeout(() => go("idle"), 1600))
    }, $wait))
  }
  return <Stack gap={4}>
    <div class="micro">
      <Button variant="primary" class="save" ref={(el: HTMLElement) => { saveBtn = el }} on:click={save}>Değişiklikleri kaydet</Button>
    </div>
    <Stack direction="row" gap={4} align="center" wrap>
      <Field label="Sonuç"><Segmented bind:value={$result} aria-label="Sonuç" options={[{ value: "success", label: "başarı" }, { value: "error", label: "hata" }]} /></Field>
      <If when={$result === "success"}><Toggle bind:value={$confetti} label="Konfeti" /></If>
      <Field label="Bekleme"><Slider bind:value={$wait} min={300} max={3000} step={100} format={(v: number) => v + " ms"} /></Field>
    </Stack>
  </Stack>
}
`
const MORPH_CSS = `${BASE_CSS}.save { min-block-size: 2.75rem; }
`

export default function MotionMicro() {
  document.title = "Mikro etkileşimler · MarchJS"
  return <Section kicker="Hareket" title="Mikro etkileşimler" lead="Dokunuşa cevap veren küçük hareketler: basılan yerden yayılan dalga, imlece çekilen düğme, katmanları derinliğine göre kayan kart, yaylı basma ve yükleniyor → tamam / hata durumuna dönüşen düğme. Hareketi azalt tercihinde hepsi sakinleşir.">
    <CodePanel id="dalga" step={1} title="Dalga (ripple)" text={<p><code>use:ripple</code> basılan noktadan yayılan bir mürekkep çizer; klavyeyle (Enter, boşluk) ortadan yayılır, rengi öğenin yazı rengidir. Düğmelere ve karta bas; süreyi, yoğunluğu ve ortadan başlamayı değiştir.</p>}>
      <ExampleIde label="Dalga" files={[{ name: "Ripple.tsx", code: RIPPLE_TSX }, { name: "micro.css", code: RIPPLE_CSS }]} />
    </CodePanel>
    <CodePanel id="miknatis" step={2} title="Mıknatıs" text={<p><code>use:magnet</code> ile düğme imlece doğru çekilir, imleç ayrılınca yayla yerine oturur. İmleci düğmelerin yakınında gezdir; çekimin gücünü <code>strength</code> belirler.</p>}>
      <ExampleIde label="Mıknatıs" files={[{ name: "Magnet.tsx", code: MAGNET_TSX }, { name: "micro.css", code: MAGNET_CSS }]} />
    </CodePanel>
    <CodePanel id="egim-parallax" step={3} title="Eğim ve katman parallax" text={<p><code>use:hoverParallax</code> kartı imlece doğru eğer; içindeki katmanlar <code>data-depth</code> değerlerine göre farklı miktarda kayar, imleç çıkınca yayla toplanır. İmleci kartın üstünde gezdir, derinliği ve eğimi değiştir.</p>}>
      <div class="cp-tall"><ExampleIde label="Eğim ve katman parallax" files={[{ name: "TiltParallax.tsx", code: PARALLAX_TSX }, { name: "parallax.css", code: PARALLAX_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="yayli-basma" step={4} title="Yaylı basma" text={<p><code>use:press</code> ile öğe basılı tutulunca küçülür, bırakınca seçilen yayla aşıp yerine oturur. Basınca ne kadar küçüleceğini ve yayı seç, sonra düğmeyi tut ve bırak.</p>}>
      <ExampleIde label="Yaylı basma" files={[{ name: "SpringPress.tsx", code: PRESS_TSX }, { name: "micro.css", code: PRESS_CSS }]} />
    </CodePanel>
    <CodePanel id="durum-morph" step={5} title="Durum morph" text={<p><code>stateMorph(düğme, durum)</code>: Kaydet'e basınca düğme daireye daralır ve döner; sonuç gelince onay ya da çarpı çizilir (hata sallanır), başarıda konfeti; sonra eski hâline yayla döner. Ekran okuyucuya durum bildirilir. Sonucu ve bekleme süresini değiştirip dene.</p>}>
      <ExampleIde label="Durum morph" files={[{ name: "StateMorph.tsx", code: MORPH_TSX }, { name: "micro.css", code: MORPH_CSS }]} />
    </CodePanel>
  </Section>
}
