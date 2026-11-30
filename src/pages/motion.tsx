// Motion basics (/motion/basics): spring and tween, moving numbers, FLIP lists, timeline and stagger, gestures,
// spotlight / particles / parallax and reveal, each in MarchIDE's example layout (the preview and the code that draws
// it). The old topic pages (/motion/spring-tween…) open this page at their section. All of it honours reduced motion.
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/motion.ts";

const SPRING_TSX = `import { spring, tween } from "march/motion"
import { Field, Slider, Stack } from "march/ui"

export function SpringTween() {
  let $target = 120
  // the same target, two kinds of motion: a spring overshoots and settles, a tween follows its easing curve
  const x = spring(() => $target, { stiffness: 210, damping: 16 })
  const y = tween(() => $target, { duration: 700, easing: "easeOutBounce" })
  return <Stack gap={3}>
    <Field label={"Hedef: " + $target + "px"}><Slider bind:value={$target} min={0} max={260} /></Field>
    <div class="track"><span class="ball" style={{ transform: "translateX(" + x() + "px)" }}>yay</span></div>
    <div class="track"><span class="ball tween" style={{ transform: "translateX(" + y() + "px)" }}>tween</span></div>
  </Stack>
}
`
const SPRING_CSS = `.track { position: relative; block-size: 2.75rem; border-radius: 999px; background: var(--m-surface-2); }
.ball { position: absolute; inset-block-start: .25rem; inset-inline-start: .25rem; display: grid; place-items: center; inline-size: 4rem; block-size: 2.25rem; border-radius: 999px; background: var(--m-primary-solid); color: var(--m-on-primary); font-size: var(--m-text-xs); font-weight: 700; box-shadow: var(--m-shadow-2); }
.ball.tween { background: var(--m-cat-2); color: #fff; }
`
const NUMBERS_TSX = `import { tween } from "march/motion"
import { Button, Stack } from "march/ui"
import { plus } from "march/icons"

export function Numbers() {
  let $value = 1240
  // the number flows to its new value; tabular figures keep the digits from jumping
  const shown = tween(() => $value, { duration: 900, easing: "easeOutExpo" })
  return <Stack gap={3}>
    <p class="big">{() => Math.round(shown()).toLocaleString("tr")}</p>
    <Stack direction="row" gap={2}>
      <Button icon={plus} on:click={() => { $value += Math.round(200 + Math.random() * 3000) }}>Artır</Button>
      <Button variant="ghost" on:click={() => { $value = 0 }}>Sıfırla</Button>
    </Stack>
  </Stack>
}
`
const NUMBERS_CSS = `.big { margin: 0; font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: clamp(2.5rem, 6vw, 4rem); letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
`
const FLIP_TSX = `import { For, If } from "march"
import { tilt } from "march/motion"
import { Button, IconButton, Stack } from "march/ui"
import { plus, refresh, x } from "march/icons"

interface Item { id: number; name: string; tone: number }
const NAMES = ["Elmas", "Akçe", "Sohbet", "Etkinlik", "Canlı", "Oyun", "Market", "Radyo", "Akademi", "Kurye"]

export function FlipList() {
  let $items: Item[] = NAMES.slice(0, 6).map((name, i) => ({ id: i + 1, name, tone: (i % 8) + 1 }))
  let $panel = true
  let nextId = 7
  const add = () => { const id = nextId++; $items = [{ id, name: NAMES[id % NAMES.length]!, tone: (id % 8) + 1 }, ...$items] }
  const shuffle = () => { $items = [...$items].sort(() => Math.random() - 0.5) }
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" icon={plus} on:click={add}>Ekle</Button>
      <Button icon={refresh} on:click={shuffle}>Karıştır</Button>
      <Button variant="ghost" on:click={() => { $panel = !$panel }}>Paneli aç/kapat</Button>
    </Stack>
    <ul class="cards">
      <For each={$items} key="id" animate>{(it: () => Item) =>
        <li class={"card tone-" + it().tone} use:tilt={{ max: 8 }}>
          <strong>{it().name}</strong>
          <IconButton size="sm" icon={x} label="Kaldır" onClick={() => { $items = $items.filter((i) => i.id !== it().id) }} />
        </li>}
      </For>
    </ul>
    <If when={$panel}>
      <div class="panel" transition:fly={{ y: 24, duration: 320 }}>Uçarak gelir, uçarak gider (transition:fly).</div>
    </If>
  </Stack>
}
`
const FLIP_CSS = `.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: var(--m-space-3); margin: 0; padding: 0; list-style: none; }
.card { display: flex; align-items: center; justify-content: space-between; min-block-size: 4rem; padding: var(--m-space-3) var(--m-space-3) var(--m-space-3) var(--m-space-4); border-radius: var(--m-radius-3); color: #fff; box-shadow: var(--m-shadow-2); }
.card .m-icon-btn { color: rgb(255 255 255 / .85); }
.tone-1 { background: var(--m-cat-1); } .tone-2 { background: var(--m-cat-2); } .tone-3 { background: var(--m-cat-3); } .tone-4 { background: var(--m-cat-4); }
.tone-5 { background: var(--m-cat-5); } .tone-6 { background: var(--m-cat-6); } .tone-7 { background: var(--m-cat-7); } .tone-8 { background: var(--m-cat-8); }
.panel { padding: var(--m-space-4); border-radius: var(--m-radius-3); background: var(--m-primary-soft); color: var(--m-primary-text); font-weight: 500; }
`
const TIMELINE_TSX = `import { timeline, stagger } from "march/motion"
import { Button, Stack } from "march/ui"
import { sparkles } from "march/icons"

export function TimelineStagger() {
  let dots: HTMLElement | undefined
  // two steps on one timeline: the dots come in from the centre outwards, then turn, the second step overlapping the first
  const play = () => {
    if (!dots) return
    void timeline({ root: dots, defaults: { duration: 520, easing: "easeOutExpo" } })
      .add(".dot", [{ opacity: 0, transform: "translateY(28px) scale(.5)" }, { opacity: 1, transform: "none" }], { stagger: stagger(45, { from: "center", total: 16 }) })
      .add(".dot", [{ transform: "none" }, { transform: "rotate(180deg) scale(.8)" }, { transform: "none" }], { at: "-=250", stagger: 25 })
      .play()
  }
  return <Stack gap={3}>
    <Button variant="primary" icon={sparkles} on:click={play}>Oynat</Button>
    <div class="dots" ref={(el: HTMLElement) => { dots = el; queueMicrotask(play) }}>
      {Array.from({ length: 16 }, (_, i) => <i class={"dot tone-" + ((i % 8) + 1)} />)}
    </div>
  </Stack>
}
`
const TIMELINE_CSS = `.dots { display: grid; grid-template-columns: repeat(8, 1fr); gap: var(--m-space-2); max-inline-size: 22rem; }
.dot { aspect-ratio: 1; border-radius: 30%; }
.tone-1 { background: var(--m-cat-1); } .tone-2 { background: var(--m-cat-2); } .tone-3 { background: var(--m-cat-3); } .tone-4 { background: var(--m-cat-4); }
.tone-5 { background: var(--m-cat-5); } .tone-6 { background: var(--m-cat-6); } .tone-7 { background: var(--m-cat-7); } .tone-8 { background: var(--m-cat-8); }
`
const GESTURES_TSX = `import { drag, magnet, press } from "march/motion"
import { confetti } from "march/fx"
import { Button, Stack, toast } from "march/ui"

export function Gestures() {
  const celebrate = (e: MouseEvent) => {
    const r = (e.currentTarget as Element).getBoundingClientRect()
    void confetti({ x: r.left + r.width / 2, y: r.top })
    toast("Kutlama!", { kind: "success" })
  }
  return <Stack gap={4}>
    {/* drag: springs back when let go; with the keyboard, focus it and use the arrow keys */}
    <div class="zone"><div class="draggable" tabindex="0" use:drag={{ snapBack: true }}>Sürükle beni</div></div>
    <Stack direction="row" justify="center">
      <Button variant="primary" size="lg" use:magnet={{ strength: 0.4 }} use:press on:click={celebrate}>Mıknatıs + konfeti</Button>
    </Stack>
  </Stack>
}
`
const GESTURES_CSS = `.zone { display: grid; place-items: center; block-size: 10rem; border: 1.5px dashed var(--m-border); border-radius: var(--m-radius-3); background: var(--m-surface-2); }
.draggable { padding: var(--m-space-3) var(--m-space-4); border-radius: var(--m-radius-3); background: var(--m-mark); color: var(--m-on-mark); font-weight: 600; cursor: grab; box-shadow: var(--m-shadow-3); user-select: none; touch-action: none; }
`
const SPOT_TSX = `import { parallax } from "march/motion"
import { Particles, spotlight } from "march/fx"
import { Badge } from "march/ui"

export function Spotlight() {
  // the light follows the pointer (CSS variables --m-spot-x / --m-spot-y, no inline style); the particles react to it;
  // the glow layer moves at its own speed
  return <div class="stage m-spotlight" use:spotlight>
    <Particles count={60} links={100} interactive class="m-fx-fill" />
    <div class="glow" use:parallax={0.15} />
    <div class="content">
      <Badge tone="primary">fx</Badge>
      <h3 class="title m-gradient-text">Işık seni izler.</h3>
      <p>İmleci kartın üstünde gezdir.</p>
    </div>
  </div>
}
`
const SPOT_CSS = `.stage { position: relative; overflow: hidden; isolation: isolate; display: grid; place-items: center; min-block-size: 18rem; border-radius: var(--m-radius-4); background: var(--m-stage); color: #fff; }
.glow { position: absolute; inset: -20%; z-index: -1; background: radial-gradient(30% 35% at 30% 40%, var(--m-glow-1), transparent 70%), radial-gradient(30% 35% at 70% 60%, var(--m-glow-2), transparent 70%); filter: blur(30px); }
.content { position: relative; display: flex; flex-direction: column; align-items: center; gap: var(--m-space-2); padding: var(--m-space-5); text-align: center; }
.content p { margin: 0; color: rgb(255 255 255 / .7); }
.title { margin: 0; font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: clamp(1.75rem, 4vw, 2.5rem); letter-spacing: -.03em; }
`
const REVEAL_TSX = `import { reveal } from "march/motion"
import { Button, Card, Stack } from "march/ui"
import { refresh } from "march/icons"

export function Reveal() {
  let $run = 0
  // each card plays once when it comes into view, a little after the one before it
  return <Stack gap={3}>
    <Button icon={refresh} variant="ghost" on:click={() => { $run++ }}>Yeniden oynat</Button>
    {() => { $run; return <div class="grid">{Array.from({ length: 6 }, (_, i) =>
      <Card use:reveal={{ delay: i * 70, y: 24 }}><strong>Kart {i + 1}</strong><p>Sırayla belirir.</p></Card>)}</div> }}
  </Stack>
}
`
const REVEAL_CSS = `.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); gap: var(--m-space-3); }
.grid p { margin: 0; color: var(--m-muted); }
`

const OLD: Record<string, string> = { "spring-tween": "yay-tween", "numbers": "sayilar", "flip": "flip", "timeline-stagger": "zaman-cizelgesi", "gestures": "jestler", "spotlight": "spot-isigi", "reveal": "belir" }

export default function Motion(props: { params?: { rest?: string } }) {
  // the seven basics pages are one page now: an old address opens it at its section
  const at = OLD[(props.params?.rest ?? "").split("/")[0] ?? ""]
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  const params = at ? { rest: "basics" } : props.params
  const RENDER: Record<string, () => unknown> = {
    "basics": () => <>
      <CodePanel id="yay-tween" step={1} title="Yay ve tween" text={<p>Aynı hedefe iki fizik: <code>spring</code> hedefi biraz aşar ve yerine oturur, <code>tween</code> bir eğriyi (burada sekme) izler. İkisi de bir sinyali izler: kaydırıcıyı oynat, ikisi de yeni hedefe gider.</p>}>
        <ExampleIde label="Yay ve tween" files={[{ name: "SpringTween.tsx", code: SPRING_TSX }, { name: "motion.css", code: SPRING_CSS }]} />
      </CodePanel>
      <CodePanel id="sayilar" step={2} title="Hareketli sayılar" text={<p><code>tween</code> bir sayının yeni değerine akarak gitmesini sağlar. Tabular rakamlar (<code>font-variant-numeric: tabular-nums</code>) her rakama aynı genişliği verir, sayı değişirken metin zıplamaz.</p>}>
        <ExampleIde label="Hareketli sayılar" files={[{ name: "Numbers.tsx", code: NUMBERS_TSX }, { name: "number.css", code: NUMBERS_CSS }]} />
      </CodePanel>
      <CodePanel id="flip" step={3} title="FLIP listeler" text={<p><code>&lt;For each key animate&gt;</code> ile öğeler eklenince, karışınca ya da silinince yeni yerlerine kayar (FLIP). <code>use:tilt</code> kartı imlece doğru eğer, <code>transition:fly</code> panelin giriş ve çıkışını çizer.</p>}>
        <ExampleIde label="FLIP listeler" files={[{ name: "FlipList.tsx", code: FLIP_TSX }, { name: "cards.css", code: FLIP_CSS }]} />
      </CodePanel>
      <CodePanel id="zaman-cizelgesi" step={4} title="Zaman çizelgesi ve stagger" text={<p><code>timeline</code> adımları bir sıraya koyar; <code>stagger</code> her öğeye ortadan dışa doğru küçük bir gecikme verir. İkinci adım <code>at: "-=250"</code> ile birinci bitmeden başlar.</p>}>
        <ExampleIde label="Zaman çizelgesi ve stagger" files={[{ name: "TimelineStagger.tsx", code: TIMELINE_TSX }, { name: "dots.css", code: TIMELINE_CSS }]} />
      </CodePanel>
      <CodePanel id="jestler" step={5} title="Jestler" text={<p><code>use:drag</code> öğeyi sürüklenebilir yapar; bırakınca yerine yaylanır, odaklayıp ok tuşlarıyla da kaydırılır. <code>use:magnet</code> düğmeyi imlece çeker, <code>use:press</code> basınca küçültür; tıklayınca <code>confetti</code> patlar.</p>}>
        <ExampleIde label="Jestler" files={[{ name: "Gestures.tsx", code: GESTURES_TSX }, { name: "drag.css", code: GESTURES_CSS }]} />
      </CodePanel>
      <CodePanel id="spot-isigi" step={6} title="Spot ışığı, parçacıklar, parallax" text={<p><code>use:spotlight</code> ışığı imlecin olduğu yere CSS değişkenleriyle taşır, satır içi stil yazmaz. <code>Particles</code> imlece tepki veren parçacıklar çizer, <code>use:parallax</code> arka katmanı farklı hızda kaydırır.</p>}>
        <ExampleIde label="Spot ışığı, parçacıklar, parallax" files={[{ name: "Spotlight.tsx", code: SPOT_TSX }, { name: "stage.css", code: SPOT_CSS }]} />
      </CodePanel>
      <CodePanel id="belir" step={7} title="Kayınca belir" text={<p><code>use:reveal</code> öğe görünür alana girince bir kez oynar; <code>delay</code> ile kartlar sırayla belirir. Azaltılmış hareket açıksa öğeler doğrudan yerinde görünür.</p>}>
        <ExampleIde label="Kayınca belir" files={[{ name: "Reveal.tsx", code: REVEAL_TSX }, { name: "grid.css", code: REVEAL_CSS }]} />
      </CodePanel>
    </>,
  }
  return <Hub section="/motion" topics={TOPICS} kicker="Hareket" title="Hareket ve efektler" lead="march/motion: yay fiziği, tween, FLIP, zaman çizelgesi, jestler ve kaydırma tetikleyicileri. march/fx: parçacıklar, konfeti, spot ışığı. Satır içi stil yerine CSS değişkenleri; 'hareketi azalt' açıkken sakinleşir." render={RENDER} params={params} />
}
