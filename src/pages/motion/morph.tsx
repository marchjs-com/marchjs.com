// Motion › Morph: container transforms (button → dialog, card → page), shared element FLIP, icon morphs and shape
// morphs, each in MarchIDE's example layout (the preview and the code that draws it). Each one is an engine Playback
// (global speed, "Stop all", reduced motion).
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// the options row every example draws above its preview
const CONTROLS_CSS = `.controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: var(--m-space-3); align-items: end; }
`

const DIALOG_TSX = `import { morph, morphBack, type Playback } from "march/motion"
import { Button, Field, Select, Slider, Stack, TextInput, Toggle } from "march/ui"

const EASES = [
  { value: "expo", label: "hızlı" }, { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" },
  { value: "back", label: "geri" }, { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function ButtonToDialog() {
  let $duration = 520
  let $ease = "expo"
  let $fade = true
  let $open = false
  let $name = "HADİ buluşması"
  let $date = ""
  let trigger: HTMLElement | undefined
  let dialog: HTMLElement | undefined
  let closing: Playback | null = null

  // show the dialog first, then morph grows it out of the button's box (a clip plus a move): the content is
  // clipped open, never stretched; fadeContent fades it in on the way
  const openDialog = () => {
    $open = true
    queueMicrotask(() => {
      if (!trigger || !dialog) return
      morph(trigger, dialog, { duration: $duration, easing: $ease, fadeContent: $fade })
      dialog.querySelector<HTMLElement>("input")?.focus()
    })
  }
  // morphBack shrinks it into the button; only when that finished is it hidden and focus goes back to the button.
  // Opening again during the shrink cancels it (state "idle"): the dialog stays open.
  const closeDialog = () => {
    if (!trigger || !dialog || !$open || closing) return
    const p = closing = morphBack(dialog, trigger, { duration: $duration * 0.8, fadeContent: $fade })
    void p.finished.then(() => {
      if (closing === p) closing = null
      if (p.state !== "finished") return
      $open = false
      trigger?.focus()
    })
  }

  return <Stack gap={3}>
    <div class="controls">
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={200} max={1400} step={20} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
      <Toggle bind:value={$fade} label="İçerik solması" />
    </div>
    <div class="box">
      <Button variant="primary" ref={(el: HTMLElement) => { trigger = el }} on:click={openDialog} aria-haspopup="dialog" aria-expanded={String($open)}>Yeni etkinlik</Button>
      <div class="dialog" role="dialog" aria-modal="false" aria-labelledby="new-event-title" hidden={!$open}
        ref={(el: HTMLElement) => { dialog = el }} on:keydown={(e: KeyboardEvent) => { if (e.key === "Escape") closeDialog() }}>
        <h3 id="new-event-title">Yeni etkinlik</h3>
        <Field label="Ad"><TextInput bind:value={$name} /></Field>
        <Field label="Tarih"><TextInput type="date" bind:value={$date} /></Field>
        <div class="actions">
          <Button variant="ghost" on:click={closeDialog}>Vazgeç</Button>
          <Button variant="primary" on:click={closeDialog}>Kaydet</Button>
        </div>
      </div>
    </div>
  </Stack>
}
`
const DIALOG_CSS = CONTROLS_CSS + `.box { position: relative; display: grid; place-items: center; inline-size: 100%; min-block-size: 18rem; }
.dialog { position: absolute; inset: 0; margin: auto; inline-size: min(100%, 22rem); block-size: fit-content; display: grid; gap: var(--m-space-3);
  padding: var(--m-space-5); border-radius: var(--m-radius-4, 1rem); background: var(--m-surface); border: 1px solid var(--m-border); box-shadow: var(--m-shadow-2); }
.dialog[hidden] { display: none; }
.dialog h3 { margin: 0; font-size: var(--m-text-lg, 1.125rem); }
.actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--m-space-2); }
`

const CARD_TSX = `import { morph, morphBack, type Playback } from "march/motion"
import { Button, Field, Select, Slider, Stack } from "march/ui"

interface Card { id: string; title: string; text: string; tone: string }
const CARDS: Card[] = [
  { id: "x", title: "HADİ Studio", text: "Yaz koleksiyonu çekimleri ve kampanya takvimi.", tone: "o" },
  { id: "y", title: "HADİ Radyo", text: "Haftalık yayın akışı ve konuk listesi.", tone: "b" },
  { id: "z", title: "HADİ Bahçe", text: "Mevsimlik dikim planı ve sulama saatleri.", tone: "g" },
]
const EASES = [
  { value: "expo", label: "hızlı" }, { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" },
  { value: "back", label: "geri" }, { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function CardToPage() {
  let $duration = 600
  let $ease = "expo"
  let $page = ""
  const $current = CARDS.find((c) => c.id === $page)
  const cards = new Map<string, HTMLElement>()
  let page: HTMLElement | undefined
  let closing: Playback | null = null

  // the page opens from where the card sits, to its own size
  const openCard = (id: string) => {
    $page = id
    queueMicrotask(() => {
      const card = cards.get(id)
      if (!card || !page) return
      morph(card, page, { duration: $duration, easing: $ease })
      page.querySelector<HTMLElement>("button")?.focus()
    })
  }
  // back: the page shrinks into its card again, then closes and the card gets the focus
  const closeCard = () => {
    const card = cards.get($page)
    if (!card || !page || closing) return
    const p = closing = morphBack(page, card, { duration: $duration * 0.75 })
    void p.finished.then(() => {
      if (closing === p) closing = null
      if (p.state !== "finished") return
      $page = ""
      card.focus()
    })
  }

  return <Stack gap={3}>
    <div class="controls">
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={200} max={1400} step={20} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
    </div>
    <div class="cards-wrap">
      <ul class="cards">
        {CARDS.map((c) => <li>
          <Button variant="ghost" class={"card t-" + c.tone} ref={(el: HTMLElement) => { cards.set(c.id, el) }} on:click={() => openCard(c.id)}>
            <strong>{c.title}</strong><span>{c.text}</span>
          </Button>
        </li>)}
      </ul>
      <section class={"page t-" + ($current?.tone ?? "o")} hidden={!$page} aria-label={$current?.title ?? ""} ref={(el: HTMLElement) => { page = el }}>
        <Button size="sm" variant="secondary" on:click={closeCard}>Geri</Button>
        <h3>{$current?.title}</h3>
        <p>{$current?.text}</p>
        <p>Bu alan kartın büyümüş hâli: içerik kırpma ile açılır, metin gerilmez.</p>
      </section>
    </div>
  </Stack>
}
`
const CARD_CSS = CONTROLS_CSS + `.cards-wrap { position: relative; inline-size: 100%; min-block-size: 16rem; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: var(--m-space-3); margin: 0; padding: 0; list-style: none; }
.cards li { display: grid; min-inline-size: 0; }
/* a card is a Button: its label becomes a title over a line of text, at the bottom of a tall tile */
.cards .card.m-btn { display: grid; align-content: end; justify-content: stretch; block-size: auto; min-block-size: 9rem; padding: var(--m-space-4);
  border-radius: var(--m-radius-3); text-align: start; white-space: normal; overflow-wrap: anywhere; font-weight: 400; }
.cards .card .m-btn-label { display: grid; gap: var(--m-space-1); }
.cards .card strong { font-size: var(--m-text-lg, 1.125rem); }
.cards-wrap .t-o { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.cards-wrap .t-b { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.cards-wrap .t-g { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.page { position: absolute; inset: 0; display: grid; align-content: start; justify-items: start; gap: var(--m-space-2); padding: var(--m-space-5);
  border-radius: var(--m-radius-3); overflow: auto; }
.page[hidden] { display: none; }
.page h3 { margin: var(--m-space-2) 0 0; font-size: var(--m-text-2xl, 1.5rem); }
.page p { margin: 0; max-inline-size: 40ch; }
`

const SHARED_TSX = `import { morph } from "march/motion"
import { Button, Field, Select, Slider, Stack } from "march/ui"

interface Person { id: string; name: string; role: string; tone: number }
const PEOPLE: Person[] = [
  { id: "a", name: "Ada", role: "Tasarım", tone: 1 },
  { id: "b", name: "Bora", role: "Ürün", tone: 2 },
  { id: "c", name: "Ceren", role: "Mühendislik", tone: 3 },
  { id: "d", name: "Deniz", role: "Pazarlama", tone: 4 },
]
const EASES = [
  { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" }, { value: "back", label: "geri" },
  { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function SharedElement() {
  let $duration = 500
  let $ease = "spring"
  let $who = "a"
  const $person = PEOPLE.find((p) => p.id === $who)!;
  const thumbs = new Map<string, HTMLElement>()
  let big: HTMLElement | undefined

  // FLIP: the big picture changes at once, then mode "scale" plays it from the thumbnail's box to its own;
  // hideSource: false keeps the thumbnail where it is
  const pick = (id: string) => {
    if (id === $who) return
    $who = id
    queueMicrotask(() => {
      const thumb = thumbs.get(id)
      if (thumb && big) morph(thumb, big, { mode: "scale", hideSource: false, duration: $duration, easing: $ease })
    })
  }

  return <Stack gap={3}>
    <div class="controls">
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={200} max={1400} step={20} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
    </div>
    <div class="shared">
      <div class={"big c" + $person.tone} ref={(el: HTMLElement) => { big = el }} role="img" aria-label={$person.name}>
        <span>{$person.name.slice(0, 1)}</span>
      </div>
      <p class="who"><strong>{$person.name}</strong> {$person.role}</p>
      <div class="thumbs" role="radiogroup" aria-label="Kişi">
        {PEOPLE.map((p) => <Button variant="ghost" role="radio" aria-checked={String($who === p.id)} aria-label={p.name}
          class={"thumb c" + p.tone} ref={(el: HTMLElement) => { thumbs.set(p.id, el) }} on:click={() => pick(p.id)}>{p.name.slice(0, 1)}</Button>)}
      </div>
    </div>
  </Stack>
}
`
const SHARED_CSS = CONTROLS_CSS + `.shared { display: grid; justify-items: center; gap: var(--m-space-3); inline-size: 100%; }
.big { display: grid; place-items: center; inline-size: 8rem; aspect-ratio: 1; border-radius: 50%; color: var(--m-on-brand-purple);
  font-size: var(--m-text-3xl, 2rem); font-weight: 700; box-shadow: var(--m-shadow-2); }
.who { margin: 0; display: flex; gap: var(--m-space-2); align-items: baseline; color: var(--m-muted); }
.who strong { color: var(--m-text); }
.thumbs { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--m-space-2); }
/* a thumbnail is a round Button in the person's colour */
.thumbs .thumb.m-btn { inline-size: 2.75rem; block-size: auto; aspect-ratio: 1; padding: 0; justify-content: center; border-radius: 50%;
  border: 2px solid transparent; color: var(--m-on-brand-purple); font-weight: 700; }
.thumbs .thumb[aria-checked="true"] { border-color: var(--m-text); }
.shared .c1 { background: var(--m-cat-1); } .shared .c2 { background: var(--m-cat-2); }
.shared .c3 { background: var(--m-cat-3); } .shared .c4 { background: var(--m-cat-4); }
`

const ICON_TSX = `import { effect } from "march"
import { morphIcon, MORPH_ICONS, type MorphIconName } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, IconButton, Select, Slider, Stack } from "march/ui"

// every morph icon is the same three bars, so any two blend point by point:
// play pause menu close plus check minus
interface Pair { a: MorphIconName; b: MorphIconName; la: string; lb: string }
const PAIRS: Pair[] = [
  { a: "play", b: "pause", la: "Oynat", lb: "Duraklat" },
  { a: "menu", b: "close", la: "Menüyü aç", lb: "Menüyü kapat" },
  { a: "plus", b: "check", la: "Ekle", lb: "Eklendi" },
]
const EASES = [
  { value: "spring-snappy", label: "çevik yay" }, { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" },
  { value: "back", label: "geri" }, { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function IconMorph() {
  let $ease = "spring-snappy"
  let $duration = 380
  let $on = PAIRS.map(() => false)
  const paths: SVGPathElement[] = []

  const toggle = (i: number) => {
    const next = !$on[i]
    $on = $on.map((v, j) => (j === i ? next : v))
    const p = PAIRS[i]!
    if (paths[i]) morphIcon(paths[i]!, next ? p.b : p.a, { easing: $ease, duration: $duration })
  }
  const toggleAll = () => PAIRS.forEach((_, i) => toggle(i))
  // a changed option plays every icon once with it
  effect(() => { void [$ease, $duration]; queueMicrotask(toggleAll) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
      <Field label={"Süre: " + $duration + " ms"}><Slider bind:value={$duration} min={150} max={1200} step={10} /></Field>
    </div>
    <div class="icons">
      {PAIRS.map((p, i) => <IconButton class="morph" pressed={$on[i]} label={$on[i] ? p.lb : p.la} on:click={() => toggle(i)}
        icon={<svg viewBox="0 0 24 24" aria-hidden="true"><path d={MORPH_ICONS[p.a]} ref={(el: SVGPathElement) => { paths[i] = el }} /></svg>} />)}
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={toggleAll}>Tekrar oynat</Button>
  </Stack>
}
`
const ICON_CSS = CONTROLS_CSS + `.icons { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--m-space-4); }
/* round coloured IconButtons, the same look pressed or not */
.icons .morph.m-icon-btn { inline-size: 4rem; block-size: 4rem; border-radius: 50%; box-shadow: var(--m-shadow-2);
  background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.icons .morph.m-icon-btn:nth-child(2) { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.icons .morph.m-icon-btn:nth-child(3) { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.icons .morph svg { inline-size: 1.75rem; block-size: 1.75rem; fill: currentColor; }
`

const SHAPE_TSX = `import { effect } from "march"
import { shapeMorph, type ShapeName } from "march/motion"
import { refresh } from "march/icons"
import { Button, Field, Select, Slider, Stack } from "march/ui"

interface Shape { value: ShapeName; label: string }
const SHAPES: Shape[] = [
  { value: "circle", label: "daire" }, { value: "square", label: "kare" }, { value: "triangle", label: "üçgen" }, { value: "diamond", label: "elmas" },
  { value: "hexagon", label: "altıgen" }, { value: "star", label: "yıldız" }, { value: "blob", label: "damla" }, { value: "flower", label: "çiçek" },
]
const EASES = [
  { value: "in-out", label: "yumuşak" }, { value: "spring", label: "yay" }, { value: "back", label: "geri" },
  { value: "bounce", label: "sekme" }, { value: "linear", label: "doğrusal" },
]

export function ShapeMorph() {
  let $shape = "star" as ShapeName
  let $ease = "spring"
  let $points = 60
  let el: HTMLElement | undefined

  // every shape is a clip-path polygon sampled at the same angles (points: how many), so the browser
  // blends between them and the engine times it
  const reshape = () => { if (el) shapeMorph(el, $shape, { easing: $ease, points: $points }) }
  effect(() => { void [$shape, $ease, $points]; queueMicrotask(reshape) })

  return <Stack gap={3}>
    <div class="controls">
      <Field label="Şekil"><Select bind:value={$shape} options={SHAPES} placeholder={false} /></Field>
      <Field label="Eğri"><Select bind:value={$ease} options={EASES} placeholder={false} /></Field>
      <Field label={"Nokta: " + $points}><Slider bind:value={$points} min={12} max={120} step={4} /></Field>
    </div>
    <div class="stage">
      <div class="shape" ref={(node: HTMLElement) => { el = node }} role="img" aria-label={SHAPES.find((s) => s.value === $shape)!.label} />
    </div>
    <Button size="sm" variant="ghost" icon={refresh} on:click={reshape}>Tekrar oynat</Button>
  </Stack>
}
`
const SHAPE_CSS = CONTROLS_CSS + `.stage { display: grid; place-items: center; }
.shape { inline-size: min(100%, 12rem); aspect-ratio: 1;
  background: conic-gradient(from 210deg, var(--m-brand-orange), var(--m-brand-purple), var(--m-brand-blue), var(--m-brand-green), var(--m-brand-orange)); }
`

export default function MotionMorph() {
  document.title = "Morph · MarchJS"
  return <Section kicker="Hareket" title="Morph" lead="Bir öğe başka bir öğeye dönüşür: düğme diyaloğa, kart sayfaya büyür; içerik gerilmez, kırpılarak açılır, renk ve köşe yarıçapı birlikte akar. Aynı resim bir yerden ötekine FLIP ile taşınır; ikonlar ve şekiller nokta nokta dönüşür.">
    <CodePanel id="dugme-diyalog" step={1} title="Düğme → diyalog" text={<p><code>morph(button, dialog)</code> diyaloğu düğmenin kutusundan büyütür (kırpma + taşıma); <code>morphBack</code> onu düğmeye geri küçültür, bitince diyalog kapanır ve odak düğmeye döner. <strong>Yeni etkinlik</strong>'e bas; Vazgeç, Kaydet ya da Esc kapatır.</p>}>
      <div class="cp-tall"><ExampleIde label="Düğme → diyalog" files={[{ name: "ButtonToDialog.tsx", code: DIALOG_TSX }, { name: "dialog.css", code: DIALOG_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="kart-sayfa" step={2} title="Kart → sayfa" text={<p>Seçilen kart, <code>morph(card, page)</code> ile bulunduğu yerden sayfa boyutuna açılır; <strong>Geri</strong> <code>morphBack</code> ile yeniden karta küçültür. İçerik kırpılarak açılır, metin gerilmez. Bir karta tıkla.</p>}>
      <div class="cp-tall"><ExampleIde label="Kart → sayfa" files={[{ name: "CardToPage.tsx", code: CARD_TSX }, { name: "cards.css", code: CARD_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="paylasilan-oge" step={3} title="Paylaşılan öğe" text={<p>Küçük resim seçilince büyük alandaki aynı kişi, küçük resmin yerinden ölçeklenerek gelir (FLIP): <code>morph(thumb, big, {"{"} mode: "scale", hideSource: false {"}"})</code>. Kişiler arasında geçiş yap.</p>}>
      <div class="cp-tall"><ExampleIde label="Paylaşılan öğe" files={[{ name: "SharedElement.tsx", code: SHARED_TSX }, { name: "shared.css", code: SHARED_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="ikon-morph" step={4} title="İkon morph" text={<p>Oynat↔duraklat, menü↔kapat, ekle↔onay: <code>MORPH_ICONS</code>'taki her ikon aynı yapıda üç çubuk, bu yüzden <code>morphIcon</code> onları nokta nokta dönüştürür. İkonlara tıkla; eğri ya da süre değişince hepsi bir kez oynar.</p>}>
      <div class="cp-tall"><ExampleIde label="İkon morph" files={[{ name: "IconMorph.tsx", code: ICON_TSX }, { name: "icons.css", code: ICON_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="sekil-morph" step={5} title="Şekil morph" text={<p><code>shapeMorph</code> sekiz şekli aynı açılarda örneklenmiş clip-path çokgenleri olarak çizer: tarayıcı aralarını kendisi ara değerler, motor zamanlar. Bir şekil seç; <code>points</code> çokgenin nokta sayısıdır.</p>}>
      <div class="cp-tall"><ExampleIde label="Şekil morph" files={[{ name: "ShapeMorph.tsx", code: SHAPE_TSX }, { name: "shape.css", code: SHAPE_CSS }]} /></div>
    </CodePanel>
  </Section>
}
