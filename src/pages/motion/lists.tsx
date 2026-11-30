// Motion › Lists: add / remove / reorder with FLIP (any renderer: the container is watched), exit ghosts, and
// staggered entrances (linear, from the centre, across a grid), each in MarchIDE's example layout (the preview and the
// code that draws it).
import { Section } from "../../demo.tsx";
import { CodePanel } from "../../code-panel.tsx";
import { ExampleIde } from "../../playground/example-ide.tsx";

// the colours of the items, shared by the examples' stylesheets
const TONES_CSS = `.t-o { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.t-b { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.t-g { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.t-p { background: var(--m-brand-purple); color: var(--m-on-brand-purple); }
`

const FLIP_TSX = `import { effect, onCleanup, For } from "march"
import { animateList, type ListPreset } from "march/motion"
import { Button, Field, IconButton, Segmented, Slider, Stack } from "march/ui"
import { plus, refresh, x } from "march/icons"

const NAMES = ["Elma", "Armut", "Kiraz", "Erik", "Ayva", "İncir", "Nar", "Üzüm", "Dut", "Vişne", "Kayısı", "Şeftali"]
const PRESETS = [
  { value: "scale", label: "ölçek" }, { value: "rise", label: "yüksel" }, { value: "slide", label: "kay" },
  { value: "pop", label: "fırla" }, { value: "flip", label: "çevir" }, { value: "fade", label: "sol" },
]
const TONES = ["o", "b", "g", "p"]
interface Item { id: number; name: string; tone: number }

export function FlipList() {
  let $enter = "pop" as ListPreset
  let $exit = "scale" as ListPreset
  let $dur = 450
  let $items: Item[] = NAMES.slice(0, 6).map((name, i) => ({ id: i + 1, name, tone: i % 4 }))
  let next = 7
  let list: HTMLElement | undefined
  let stop: (() => void) | null = null

  // animateList watches the container's children: whoever draws them, new ones come in, removed ones leave as a
  // ghost in place, moved ones slide (FLIP). New options: bind it again.
  effect(() => {
    const o = { enter: $enter, exit: $exit, duration: $dur, stagger: 40 }
    queueMicrotask(() => { stop?.(); stop = list ? animateList(list, o) : null })
  })
  onCleanup(() => stop?.())

  const item = (id: number): Item => ({ id, name: NAMES[id % NAMES.length]!, tone: id % 4 })
  const add = () => {
    const at = Math.floor(Math.random() * ($items.length + 1)), copy = [...$items]
    copy.splice(at, 0, item(next++))
    $items = copy
  }
  const addMany = () => { $items = [...$items, item(next++), item(next++), item(next++)] }
  const remove = (id: number) => { $items = $items.filter((it) => it.id !== id) }
  const shuffle = () => {
    const a = [...$items]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!] }
    $items = a
  }
  const sort = () => { $items = [...$items].sort((a, b) => a.name.localeCompare(b.name, "tr")) }

  return <Stack gap={3}>
    <Segmented bind:value={$enter} aria-label="Giriş" options={PRESETS} />
    <Segmented bind:value={$exit} aria-label="Çıkış" options={PRESETS} />
    <Field label={"Süre: " + $dur + " ms"}><Slider bind:value={$dur} min={150} max={1200} step={25} /></Field>
    <Stack direction="row" gap={2} wrap>
      <Button size="sm" variant="primary" icon={plus} on:click={add}>Ekle</Button>
      <Button size="sm" variant="secondary" on:click={addMany}>3 ekle</Button>
      <Button size="sm" variant="secondary" icon={refresh} on:click={shuffle}>Karıştır</Button>
      <Button size="sm" variant="ghost" on:click={sort}>A → Z</Button>
    </Stack>
    <ul class="list" ref={(el: HTMLElement) => { list = el }}>
      <For each={$items} key="id">{(it: () => Item) =>
        <li class={"item t-" + TONES[it().tone]}>
          <strong>{it().name}</strong>
          <IconButton size="sm" class="remove" icon={x} label={it().name + " kaldır"} on:click={() => remove(it().id)} />
        </li>}
      </For>
    </ul>
  </Stack>
}
`
const FLIP_CSS = `.list { display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: var(--m-space-2); margin: 0; padding: 0; list-style: none; min-block-size: 8rem; }
.item { display: flex; align-items: center; justify-content: space-between; gap: var(--m-space-2); padding: var(--m-space-2) var(--m-space-2) var(--m-space-2) var(--m-space-3); border-radius: var(--m-radius-3); min-inline-size: 0; }
.item strong { overflow-wrap: anywhere; }
/* the remove button takes the item's colour */
.item .remove { flex: none; border-radius: 50%; background: color-mix(in oklab, currentColor 18%, transparent); color: inherit; }
` + TONES_CSS

const STAGGER_TSX = `import { staggerIn, type ListPreset } from "march/motion"
import { Button, Field, Segmented, Slider, Stack, Toggle } from "march/ui"

const NAMES = ["Elma", "Armut", "Kiraz", "Erik", "Ayva", "İncir", "Nar", "Üzüm", "Dut", "Vişne", "Kayısı", "Şeftali"]
const PRESETS = [
  { value: "scale", label: "ölçek" }, { value: "rise", label: "yüksel" }, { value: "slide", label: "kay" },
  { value: "pop", label: "fırla" }, { value: "flip", label: "çevir" }, { value: "fade", label: "sol" },
]
const FROM = [{ value: "start", label: "baş" }, { value: "center", label: "orta" }, { value: "end", label: "son" }, { value: "edges", label: "kenarlar" }]
const TONES = ["o", "b", "g", "p"]

export function StaggerGrid() {
  let $preset = "rise" as ListPreset
  let $from = "center"
  let $grid = true
  let $each = 45
  let grid: HTMLElement | undefined

  // staggerIn brings a set of elements in one after another: from the start, the end, the centre, the edges,
  // or (grid: [columns, rows]) by their distance on the grid
  const play = () => {
    if (grid) staggerIn(grid.children, { preset: $preset, each: $each, from: $from as "center", ...($grid ? { grid: [4, 3] as [number, number] } : {}) })
  }

  return <Stack gap={3}>
    <Segmented bind:value={$preset} aria-label="Hareket" options={PRESETS} />
    <Segmented bind:value={$from} aria-label="Başlangıç" options={FROM} />
    <Toggle bind:value={$grid} label="Izgara uzaklığı" />
    <Field label={"Aralık: " + $each + " ms"}><Slider bind:value={$each} min={10} max={150} step={5} /></Field>
    <Button variant="primary" on:click={play}>Oynat</Button>
    <ul class="tiles" aria-label="Kutular" ref={(el: HTMLElement) => { grid = el }}>
      {NAMES.map((name, i) => <li class={"tile t-" + TONES[i % 4]}>{name}</li>)}
    </ul>
  </Stack>
}
`
const STAGGER_CSS = `.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--m-space-2); inline-size: min(100%, 28rem); margin: 0; padding: 0; list-style: none; }
.tile { display: grid; place-items: center; aspect-ratio: 1; border-radius: var(--m-radius-3); font-size: var(--m-text-sm, .875rem); font-weight: 600; overflow-wrap: anywhere; text-align: center; padding: var(--m-space-1); }
` + TONES_CSS

const PRESETS_TSX = `import { onCleanup } from "march"
import { animate, listFrames, type ListPreset } from "march/motion"
import { Button, Segmented, Stack, Toggle } from "march/ui"

interface Preset { value: ListPreset; label: string }
const PRESETS: Preset[] = [
  { value: "scale", label: "ölçek" }, { value: "rise", label: "yüksel" }, { value: "slide", label: "kay" },
  { value: "pop", label: "fırla" }, { value: "flip", label: "çevir" }, { value: "fade", label: "sol" },
]
const TONES = ["o", "b", "g", "p"]

export function ListPresets() {
  let $side = "in"
  let $rtl = false
  const cards = new Map<string, HTMLElement>()

  // listFrames(name, side, rtl) gives the keyframes animateList and staggerIn use; "out" plays forth and back here
  const play = (p: ListPreset) => {
    const el = cards.get(p)
    if (el) animate(el, listFrames(p, $side as "in", $rtl), { duration: 520, easing: p === "pop" ? "spring" : "expo",
      ...($side === "out" ? { direction: "alternate" as PlaybackDirection, iterations: 2 } : {}) })
  }
  const timers: ReturnType<typeof setTimeout>[] = []
  onCleanup(() => timers.forEach(clearTimeout))
  const playAll = () => { PRESETS.forEach((p, i) => timers.push(setTimeout(() => play(p.value), i * 90))) }

  return <Stack gap={3}>
    <Segmented bind:value={$side} aria-label="Yön" options={[{ value: "in", label: "giriş" }, { value: "out", label: "çıkış" }]} />
    <Toggle bind:value={$rtl} label="Sağdan sola" />
    <Button variant="primary" on:click={playAll}>Hepsini oynat</Button>
    <ul class="presets">
      {PRESETS.map((p, i) => <li>
        <div class={"preset t-" + TONES[i % 4]} ref={(el: HTMLElement) => { cards.set(p.value, el) }}>
          <Button variant="ghost" class="play" on:click={() => play(p.value)}>{p.label}</Button>
        </div>
      </li>)}
    </ul>
  </Stack>
}
`
const PRESETS_CSS = `.presets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--m-space-2); inline-size: min(100%, 24rem); margin: 0; padding: 0; list-style: none; }
.preset { aspect-ratio: 3 / 2; border-radius: var(--m-radius-3); display: grid; }
/* the button fills its card and takes the card's colour */
.preset .play { inline-size: 100%; block-size: 100%; color: inherit; font-weight: 600; }
` + TONES_CSS

export default function MotionLists() {
  document.title = "Liste animasyonları · MarchJS"

  return <Section kicker="Hareket" title="Liste animasyonları" lead="Ekle, kaldır, karıştır, sırala: öğeler yeni yerlerine kayar, giden öğe yerinde bir kopyayla çıkar, gelenler sırayla belirir. Kapsayıcı izlendiği için her çizim yöntemiyle çalışır; uçuştaki bir öğe yeniden yer değiştirirse ekranda olduğu yerden devam eder.">
    <CodePanel id="ekle-kaldir" step={1} title="Ekle, kaldır, sırala" text={<p><code>animateList(kapsayıcı)</code> çocukları izler: eklenen gelir, silinen yerinde bir kopyayla çıkar, yer değiştirenler FLIP ile yeni yerlerine kayar. Listeyi nasıl çizdiğin fark etmez; burada <code>&lt;For each key&gt;</code> çiziyor. Giriş, çıkış ve süreyi değiştir, sonra ekle, karıştır, sırala.</p>}>
      <div class="cp-tall"><ExampleIde label="Ekle, kaldır, sırala" files={[{ name: "FlipList.tsx", code: FLIP_TSX }, { name: "list.css", code: FLIP_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="sirayla" step={2} title="Sırayla giriş" text={<p><code>staggerIn</code> bir öğe kümesini sırayla getirir: baştan, sondan, ortadan, kenarlardan ya da <code>grid</code> verilince ızgarada uzaklığa göre. <code>each</code> iki öğe arasındaki aralıktır. Seçenekleri ayarla ve Oynat'a bas.</p>}>
      <div class="cp-tall"><ExampleIde label="Sırayla giriş" files={[{ name: "StaggerGrid.tsx", code: STAGGER_TSX }, { name: "tiles.css", code: STAGGER_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="hazir" step={3} title="Hazır hareketler" text={<p><code>listFrames(ad, yön, rtl)</code> giriş ve çıkış keyframe'lerini verir; <code>animateList</code> ve <code>staggerIn</code> de bunları kullanır. Bir karta bas ya da hepsini oynat. Kayma sağdan sola yazımda aynalanır.</p>}>
      <div class="cp-tall"><ExampleIde label="Hazır hareketler" files={[{ name: "ListPresets.tsx", code: PRESETS_TSX }, { name: "presets.css", code: PRESETS_CSS }]} /></div>
    </CodePanel>
  </Section>
}
