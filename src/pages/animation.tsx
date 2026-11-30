// Motion engine (/animation/engine): one keyframe-based engine for every animation. Global control (speed, stop all,
// reduced motion, slow motion, character) with an fps / long-task meter; "one engine" (a DOM card, a canvas wave and a
// WebGL gradient in one timeline); the keyframe gallery; a timeline editor; a curve editor; the 200-item stagger check,
// each in MarchIDE's example layout (the preview and the code that draws it). The old topic pages
// (/animation/global-control…) open this page at their section. Keyframes → CSS stays its own topic.
import { keyframesCss } from "march/motion";
import { CodeView } from "march/ui";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { Demo } from "../demo.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/animation.ts";

const CONTROL_TSX = `import { effect, onCleanup } from "march"
import { motion, frameMonitor } from "march/motion"
import { Button, Field, Segmented, Slider, Stack, Toggle } from "march/ui"

export function GlobalControl() {
  // start from the saved settings: motion.config keeps them across reloads
  const s = motion.settings()
  let $speed = s.speed
  let $reduce: string = s.reduce
  let $character = s.character
  let $slow = s.slowMo < 1
  // a live meter: frames per second, dropped frames and long tasks
  const mon = frameMonitor()
  onCleanup(() => mon.stop())
  // one switchboard for every animation of the app: WAAPI, canvas, WebGL, springs and plain CSS animations
  effect(() => { motion.config({ speed: $speed, reduce: $reduce as "system", character: $character, slowMo: $slow ? 0.2 : 1 }) })
  return <Stack gap={4}>
    <div class="row">
      <Field label={"Global hız: " + $speed.toFixed(2) + "×"}><Slider bind:value={$speed} min={0.1} max={3} step={0.05} /></Field>
      <Button variant={motion.paused() ? "primary" : "secondary"} on:click={() => motion.togglePause()}>{() => motion.paused() ? "Tümünü sürdür" : "Tümünü durdur"}</Button>
    </div>
    <div class="row">
      <Field label="Hareketi azalt"><Segmented bind:value={$reduce} options={[{ value: "system", label: "Sistem" }, { value: "reduce", label: "Azalt" }, { value: "full", label: "Tam" }]} /></Field>
      <Field label="Karakter"><Segmented bind:value={$character} options={[{ value: "default", label: "Varsayılan" }, { value: "calm", label: "Sakin" }, { value: "lively", label: "Canlı" }]} /></Field>
      <Toggle bind:value={$slow}>Yavaş çekim (0.2×)</Toggle>
    </div>
    <div class="meters" aria-live="off">
      <span class="meter"><b>{() => mon.fps()}</b> fps</span>
      <span class="meter"><b>{() => mon.drops()}</b> düşen kare</span>
      <span class="meter"><b>{() => mon.longTasks()}</b> uzun görev</span>
      <span class="meter"><b>{() => mon.longest()}</b> ms en uzun</span>
      {/* a plain CSS animation (@keyframes in control.css): the same switches reach it too */}
      <span class="meter"><i class="spinner" aria-hidden="true" /> saf CSS animasyonu da aynı denetimde</span>
    </div>
  </Stack>
}
`
const CONTROL_CSS = `.row { display: flex; flex-wrap: wrap; align-items: end; gap: var(--m-space-3); min-inline-size: 0; }
.row > .m-field { flex: 1 1 14rem; min-inline-size: 0; }
.meters { display: flex; flex-wrap: wrap; gap: var(--m-space-2); }
.meter { display: inline-flex; align-items: center; gap: var(--m-space-2); padding: var(--m-space-1) var(--m-space-3); border-radius: 999px; background: var(--m-surface-2); font-size: .875rem; }
.meter b { min-inline-size: 2ch; text-align: end; font-variant-numeric: tabular-nums; }
.spinner { inline-size: 1rem; block-size: 1rem; border-radius: 50%; border: 2px solid var(--m-border-strong); border-block-start-color: var(--m-primary); animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
`
const ONE_TSX = `import { effect, onCleanup } from "march"
import { canvas2d, timeline, webgl, type Playback } from "march/motion"
import { Button, Field, Slider, Stack } from "march/ui"

// the WebGL layer: a full-screen triangle pair and a fragment shader that mixes two colours over time
const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }"
const FRAG = [
  "precision mediump float;",
  "uniform float uTime; uniform vec4 uColorA; uniform vec4 uColorB; uniform vec2 uSize;",
  "void main() {",
  "  vec2 uv = gl_FragCoord.xy / uSize;",
  "  float w = 0.5 + 0.5 * sin(uv.x * 6.2831 + uTime * 6.2831) * cos(uv.y * 3.1415 + uTime * 3.1415);",
  "  gl_FragColor = mix(uColorA, uColorB, clamp(uv.y * 0.6 + w * 0.4, 0.0, 1.0));",
  "}",
].join("\\n")

function setupGl(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true })
  if (!gl) return null
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  return { gl, prog }
}
// a canvas draws at its on-screen size (up to 2× for sharp screens)
const fit = (c: HTMLCanvasElement) => { const r = c.getBoundingClientRect(); const d = Math.min(2, globalThis.devicePixelRatio || 1); c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)) }

interface Wave { phase: number; amp: number; hue: string }

export function OneEngine() {
  let $playing = true
  let $rate = 1
  let $noGl = false
  let card: HTMLElement | undefined, wave: HTMLCanvasElement | undefined, sky: HTMLCanvasElement | undefined
  let tl: Playback | null = null
  // once the three targets are in the page: one timeline, three kinds of target, all starting at 0
  const build = () => {
    if (!card || !wave || !sky || tl) return
    fit(wave); fit(sky)
    const w = canvas2d(wave, (st: Wave, ctx) => {
      const { width: W, height: H } = ctx.canvas
      ctx.clearRect(0, 0, W, H)
      ctx.lineWidth = 3 * Math.min(2, globalThis.devicePixelRatio || 1); ctx.strokeStyle = st.hue; ctx.beginPath()
      for (let x = 0; x <= W; x += 4) { const y = H / 2 + Math.sin(x / W * Math.PI * 4 + st.phase) * st.amp * H / 100; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
      ctx.stroke()
    }, { phase: 0, amp: 10, hue: "#3b82f6" })
    const g = setupGl(sky)
    tl = timeline({ defaults: { duration: 3000, easing: "in-out" } })
      // a DOM element: WAAPI keyframes
      .add(card, [{ transform: "translateX(0%) rotate(0deg)", opacity: 0.6 }, { transform: "translateX(60%) rotate(8deg)", opacity: 1 }], { iterations: Infinity, direction: "alternate", at: 0 })
      // a canvas: plain values (numbers, colours) that the draw function reads
      .add(w, { phase: [0, Math.PI * 4], amp: [10, 38], hue: ["#3b82f6", "#ec4899"] }, { iterations: Infinity, direction: "alternate", at: 0 })
    if (g) {
      // WebGL: the values become the shader's uniforms
      const target = webgl(g.gl, g.prog, { state: { uTime: 0, uColorA: "#1e3a8a", uColorB: "#22d3ee", uSize: [sky.width, sky.height] }, draw: (gl) => { gl.viewport(0, 0, sky!.width, sky!.height); gl.drawArrays(gl.TRIANGLES, 0, 6) } })
      tl.add(target, { uTime: [0, 1], uColorA: ["#1e3a8a", "#7c3aed"], uColorB: ["#22d3ee", "#f59e0b"] }, { iterations: Infinity, direction: "alternate", at: 0 })
      target.draw()
    } else $noGl = true
    tl.play()
  }
  // one speed and one pause button for all three
  effect(() => { const r = $rate; if (tl) tl.playbackRate = r })
  onCleanup(() => tl?.cancel())
  const toggle = () => { if (!tl) return; if ($playing) tl.pause(); else tl.play(); $playing = !$playing }
  return <Stack gap={4}>
    <div class="stage">
      <div class="lane"><span class="tag">DOM · WAAPI</span><div class="card" ref={(el: HTMLElement) => { card = el; queueMicrotask(build) }}>Kart</div></div>
      <div class="lane"><span class="tag">canvas2d</span><canvas class="paint" aria-hidden="true" ref={(el: HTMLCanvasElement) => { wave = el; queueMicrotask(build) }} /></div>
      <div class="lane"><span class="tag">{() => $noGl ? "WebGL yok" : "WebGL · uniform"}</span><canvas class="paint" aria-hidden="true" ref={(el: HTMLCanvasElement) => { sky = el; queueMicrotask(build) }} /></div>
    </div>
    <div class="row">
      <Button variant="primary" on:click={toggle}>{() => $playing ? "Duraklat" : "Oynat"}</Button>
      <Field label={"Bu timeline'ın hızı: " + $rate.toFixed(2) + "×"}><Slider bind:value={$rate} min={0.25} max={3} step={0.05} /></Field>
    </div>
  </Stack>
}
`
const ONE_CSS = `.stage { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: var(--m-space-3); }
.lane { position: relative; display: flex; align-items: center; block-size: 9rem; padding: var(--m-space-3); border-radius: var(--m-radius-3); background: var(--m-surface-2); overflow: hidden; }
.tag { position: absolute; inset-block-start: var(--m-space-2); inset-inline-start: var(--m-space-2); z-index: 1; padding: 0 var(--m-space-2); border-radius: 999px; background: var(--m-surface); color: var(--m-muted); font-size: .75rem; }
.card { inline-size: 40%; padding: var(--m-space-3); border-radius: var(--m-radius-2); background: var(--m-primary-solid); color: var(--m-on-primary); font-weight: 600; text-align: center; box-shadow: var(--m-shadow-2); }
.paint { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.row { display: flex; flex-wrap: wrap; align-items: end; gap: var(--m-space-3); }
.row > .m-field { flex: 1 1 14rem; min-inline-size: 0; }
`
const GALLERY_TSX = `import { onCleanup } from "march"
import { animate, installPresets, PRESETS, stagger, timeline, type Playback, type PresetName } from "march/motion"
import { Badge, Button, Stack } from "march/ui"

// register the built-in keyframes once: after this, animate(el, "pop") plays them by name
installPresets()
const NAMES = Object.keys(PRESETS) as PresetName[]
// the endless ones (spin, pulse…): a click starts them, the next click stops them
const LOOPS = new Set(NAMES.filter((n) => (PRESETS[n][1] as { iterations?: number }).iterations === Infinity))

export function KeyframeGallery() {
  const loops = new Map<string, Playback>()
  const boxes = new Map<string, HTMLElement>()
  onCleanup(() => loops.forEach((p) => p.cancel()))
  const play = (name: PresetName) => {
    const el = boxes.get(name); if (!el) return
    if (LOOPS.has(name)) { const cur = loops.get(name); if (cur) { cur.cancel(); loops.delete(name); return } loops.set(name, animate(el, name)); return }
    animate(el, name)
  }
  // every one-shot preset at once, from the centre outwards
  const all = () => { const els = NAMES.filter((n) => !LOOPS.has(n)).map((n) => boxes.get(n)!); timeline().add(els, "fadeUp", { stagger: stagger(40, { from: "center" }) }).play() }
  return <Stack gap={3}>
    <div class="gallery">
      {NAMES.map((name) => <Button variant="ghost" class="tile" on:click={() => play(name)}>
        <span class="box" ref={(el: HTMLElement) => { boxes.set(name, el) }} />
        <span class="name">{name}</span>
        {LOOPS.has(name) ? <Badge tone="info">döngü</Badge> : null}
      </Button>)}
    </div>
    <Stack direction="row"><Button on:click={all}>Hepsini sırayla (stagger, ortadan)</Button></Stack>
  </Stack>
}
`
const GALLERY_CSS = `.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr)); gap: var(--m-space-2); }
.tile { block-size: auto; padding: var(--m-space-3) var(--m-space-2); border: 1px solid var(--m-border); }
.tile .m-btn-label { display: grid; justify-items: center; gap: var(--m-space-2); }
.box { inline-size: 2.25rem; block-size: 2.25rem; border-radius: var(--m-radius-2); background: var(--m-primary-solid); }
.name { font-size: .8rem; overflow-wrap: anywhere; }
`
const TIMELINE_TSX = `import { onCleanup } from "march"
import { installPresets, timeline, type Playback, type PresetName } from "march/motion"
import { Button, Field, Slider, Stack } from "march/ui"

// the ready keyframes by name ("fadeDown", "pop"…): installed once
installPresets()

interface Step { id: number; label: string; at: number; dur: number; frames: PresetName }
const TOTAL = 2400

export function TimelineEditor() {
  let $steps: Step[] = [
    { id: 1, label: "Başlık", at: 0, dur: 500, frames: "fadeDown" },
    { id: 2, label: "Kart", at: 300, dur: 600, frames: "zoomIn" },
    { id: 3, label: "Düğme", at: 700, dur: 500, frames: "pop" },
    { id: 4, label: "Rozet", at: 1000, dur: 700, frames: "bounceIn" },
  ]
  let $time = 0
  const els = new Map<number, HTMLElement>()
  let tl: Playback | null = null
  // the steps → one timeline (each at its own start); onUpdate moves the playhead; the time we were at is kept
  const rebuild = () => {
    const t = tl?.currentTime ?? 0
    tl?.cancel()
    tl = timeline({ onUpdate: (_p, ms) => { $time = Math.round(ms) } })
    for (const s of $steps.peek()) { const el = els.get(s.id); if (el) tl.add(el, s.frames, { at: s.at, duration: s.dur }) }
    tl.seek(Math.min(t, tl.duration))
  }
  onCleanup(() => tl?.cancel())
  const startOf = (id: number) => $steps.find((x) => x.id === id)!.at
  // drag a bar: pointer x → new start (ms), snapped to 50 ms
  const dragBar = (id: number) => (e: PointerEvent) => {
    const s = $steps.peek().find((x) => x.id === id)!
    const bar = e.currentTarget as HTMLElement, track = bar.parentElement!
    const w = track.getBoundingClientRect().width || 1, x0 = e.clientX, at0 = s.at
    bar.setPointerCapture(e.pointerId)
    const move = (m: PointerEvent) => { const at = Math.max(0, Math.min(TOTAL - s.dur, Math.round((at0 + ((m.clientX - x0) / w) * TOTAL) / 50) * 50)); $steps = $steps.map((x) => x.id === s.id ? { ...x, at } : x) }
    const up = () => { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); rebuild() }
    bar.addEventListener("pointermove", move); bar.addEventListener("pointerup", up)
  }
  // or with the keyboard: ← / → move it by 50 ms
  const key = (s: Step) => (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 50 : e.key === "ArrowLeft" ? -50 : 0
    if (!d) return
    e.preventDefault(); $steps = $steps.map((x) => x.id === s.id ? { ...x, at: Math.max(0, Math.min(TOTAL - x.dur, x.at + d)) } : x); rebuild()
  }
  return <Stack gap={3}>
    <div class="scene">
      {$steps.peek().map((s) => <span class={"item t-" + s.id} ref={(el: HTMLElement) => { els.set(s.id, el); queueMicrotask(rebuild) }}>{s.label}</span>)}
    </div>
    <div class="tracks">
      {$steps.peek().map((s) => <div class="track">
        <span class="track-name">{s.label}</span>
        <div class="lane">
          <Button variant="ghost" size="sm" class={"bar t-" + s.id} aria-label={() => s.label + ": " + startOf(s.id) + " ms'de başlar (oklarla kaydır)"}
            style={() => ({ left: (startOf(s.id) / TOTAL) * 100 + "%", width: (s.dur / TOTAL) * 100 + "%" })}
            on:pointerdown={dragBar(s.id)} on:keydown={key(s)}>{s.frames}</Button>
        </div>
      </div>)}
      <div class="playhead-lane"><span class="playhead" style={{ left: ($time / TOTAL) * 100 + "%" }} /></div>
    </div>
    {/* seek: the slider sets the time directly; onChange runs only when the user moves it */}
    <Field label={"seek: " + $time + " ms"}><Slider bind:value={$time} min={0} max={TOTAL} step={10} onChange={(v: number) => tl?.seek(v)} /></Field>
    <Stack direction="row" gap={2} wrap>
      <Button variant="primary" on:click={() => { if (tl && tl.currentTime >= tl.duration) tl.seek(0); tl?.play() }}>Oynat</Button>
      <Button on:click={() => tl?.pause()}>Duraklat</Button>
      <Button on:click={() => tl?.reverse()}>Ters</Button>
    </Stack>
  </Stack>
}
`
const TIMELINE_CSS = `.scene { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2); min-block-size: 4rem; padding: var(--m-space-3); border-radius: var(--m-radius-3); background: var(--m-surface-2); overflow: hidden; }
.item { padding: var(--m-space-2) var(--m-space-3); border-radius: var(--m-radius-2); background: var(--c); color: #fff; font-weight: 600; }
.t-1 { --c: var(--m-cat-1); } .t-2 { --c: var(--m-cat-2); } .t-3 { --c: var(--m-cat-3); } .t-4 { --c: var(--m-cat-4); }
.tracks { position: relative; display: grid; gap: var(--m-space-1); }
.track { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); align-items: center; gap: var(--m-space-2); }
.track-name { font-size: .8rem; }
.lane { position: relative; block-size: 1.75rem; border-radius: var(--m-radius-1); background: var(--m-surface-2); }
/* a bar is a button: absolutely placed on its lane, its colour from its step */
.lane > .bar { position: absolute; inset-block: 2px; min-block-size: 0; block-size: auto; padding: 0 var(--m-space-1); border-radius: var(--m-radius-1); background: var(--c); color: #fff; font-size: .7rem; cursor: grab; touch-action: none; overflow: hidden; white-space: nowrap; }
.lane > .bar:active { cursor: grabbing; }
.playhead-lane { position: absolute; inset-block: 0; inset-inline: calc(4.5rem + var(--m-space-2)) 0; pointer-events: none; }
.playhead { position: absolute; inset-block: 0; inline-size: 2px; background: var(--m-danger); }
`
const CURVE_TSX = `import { onCleanup } from "march"
import { animate, ease, springEase, type Playback } from "march/motion"
import { Button, Field, Slider, Stack } from "march/ui"

const NAMED: [string, string][] = [["out", "Çıkış"], ["in-out", "Giriş-çıkış"], ["back", "Geri"], ["expo", "Üstel"], ["spring", "Yay"], ["bounce", "Sekme"], ["steps(5, end)", "Adım"]]

export function CurveEditor() {
  let $p = [0.33, 1, 0.68, 1]
  let $named = ""
  let $k = 170
  let $c = 14
  // the easing in use: a custom spring, a named curve, or the cubic-bezier of the two handles
  const current = () => ($named === "spring*" ? springEase({ stiffness: $k, damping: $c }) : $named ? ease($named) : ease("cubic-bezier(" + $p.join(",") + ")"))
  // the curve: 80 samples of the easing, drawn in a 200 × 120 box
  const path = () => { const e = current(); let d = ""; for (let i = 0; i <= 80; i++) { const x = i / 80; d += (i ? "L" : "M") + (x * 200).toFixed(1) + " " + (160 - e(x) * 120).toFixed(1) } return d }
  // springs and bounces are computed from physics and handed to WAAPI as CSS linear()
  const css = () => current().css ?? "(yalnız JS)"
  let ball: HTMLElement | undefined
  let run: Playback | null = null
  const preview = () => { if (!ball) return; run?.cancel(); run = animate(ball, { transform: ["translateX(0px)", "translateX(220px)"] }, { duration: current().duration ?? 900, easing: current(), fill: "both" }) }
  onCleanup(() => run?.cancel())
  // drag a handle: the pointer inside the svg → its control point
  const handle = (i: 0 | 1) => (e: PointerEvent) => {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!
    const r = svg.getBoundingClientRect()
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    const move = (m: PointerEvent) => {
      const x = Math.max(0, Math.min(1, (m.clientX - r.left) / r.width)), y = (160 - ((m.clientY - r.top) / r.height) * 200) / 120
      const p = [...$p]; p[i * 2] = Math.round(x * 100) / 100; p[i * 2 + 1] = Math.round(Math.max(-0.6, Math.min(1.6, y)) * 100) / 100
      $p = p; $named = ""
    }
    const up = () => { e.target!.removeEventListener("pointermove", move as EventListener); e.target!.removeEventListener("pointerup", up); preview() }
    e.target!.addEventListener("pointermove", move as EventListener); e.target!.addEventListener("pointerup", up)
  }
  return <Stack gap={3}>
    <div class="editor">
      <svg viewBox="0 0 200 200" class="curve" role="img" aria-label="Eğri">
        <rect x="0" y="40" width="200" height="120" class="frame" />
        <path d={path} class="line" />
        {() => !$named ? [
          <line x1="0" y1="160" x2={$p[0] * 200} y2={160 - $p[1] * 120} class="arm" />,
          <line x1="200" y1="40" x2={$p[2] * 200} y2={160 - $p[3] * 120} class="arm" />,
          <circle cx={$p[0] * 200} cy={160 - $p[1] * 120} r="7" class="handle" on:pointerdown={handle(0)} />,
          <circle cx={$p[2] * 200} cy={160 - $p[3] * 120} r="7" class="handle" on:pointerdown={handle(1)} />,
        ] : null}
      </svg>
      <Stack gap={3}>
        <Stack direction="row" gap={1} wrap>
          {NAMED.map(([v, label]) => <Button size="sm" variant={() => $named === v ? "primary" : "secondary"} on:click={() => { $named = v; preview() }}>{label}</Button>)}
          <Button size="sm" variant={() => $named === "spring*" ? "primary" : "secondary"} on:click={() => { $named = "spring*"; preview() }}>Özel yay</Button>
        </Stack>
        {() => $named === "spring*" ? <Stack gap={2}>
          <Field label={"Sertlik " + $k}><Slider bind:value={$k} min={40} max={600} onCommit={preview} /></Field>
          <Field label={"Sönüm " + $c}><Slider bind:value={$c} min={2} max={60} onCommit={preview} /></Field>
        </Stack> : null}
        <code class="out">{css}</code>
      </Stack>
    </div>
    <div class="ball-lane"><span class="ball" ref={(el: HTMLElement) => { ball = el }} /></div>
    <Stack direction="row"><Button on:click={preview}>Önizle</Button></Stack>
  </Stack>
}
`
const CURVE_CSS = `.editor { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: var(--m-space-4); align-items: start; }
.curve { inline-size: 100%; max-inline-size: 16rem; aspect-ratio: 1; touch-action: none; overflow: visible; }
.frame { fill: var(--m-surface-2); stroke: var(--m-border); }
.line { fill: none; stroke: var(--m-primary); stroke-width: 3; }
.arm { stroke: var(--m-border-strong); stroke-width: 1.5; }
.handle { fill: var(--m-surface); stroke: var(--m-primary); stroke-width: 3; cursor: grab; }
.out { display: block; max-block-size: 6rem; overflow: auto; padding: var(--m-space-2); border-radius: var(--m-radius-1); background: var(--m-surface-2); font-size: .75rem; overflow-wrap: anywhere; }
.ball-lane { position: relative; block-size: 2.5rem; border-radius: 999px; background: var(--m-surface-2); overflow: hidden; }
.ball { position: absolute; inset-block-start: .25rem; inset-inline-start: .25rem; inline-size: 2rem; block-size: 2rem; border-radius: 50%; background: var(--m-primary-solid); }
`
const STAGGER_TSX = `import { frameMonitor, stagger, timeline } from "march/motion"
import { Button, Stack } from "march/ui"

export function Stagger200() {
  let $result = ""
  let host: HTMLElement | undefined
  const runIt = async () => {
    if (!host) return
    const dots = [...host.children] as HTMLElement[]
    // measure while it plays: frames, dropped frames, long tasks
    const mon = frameMonitor()
    // 200 dots on a 20 × 10 grid: the delay grows with the distance from the centre
    const p = timeline().add(dots, [{ opacity: 0, transform: "scale(.2) translateY(12px)" }, { opacity: 1, transform: "scale(1) translateY(0px)" }], { duration: 600, easing: "spring-snappy", stagger: stagger(4, { grid: [20, 10], from: "center" }) })
    const t0 = performance.now()
    p.play()
    const startMs = performance.now() - t0
    await p.finished
    const drops = mon.drops(), longT = mon.longTasks(), frames = mon.frames()
    mon.stop()
    $result = frames + " kare · " + drops + " düşen kare · " + longT + " uzun görev · başlatma " + startMs.toFixed(1) + " ms"
  }
  return <Stack gap={3}>
    <div class="dots" ref={(el: HTMLElement) => { host = el }}>{Array.from({ length: 200 }, (_, i) => <i class={"dot tone-" + ((i % 8) + 1)} />)}</div>
    <Stack direction="row" gap={3} align="center" wrap>
      <Button variant="primary" on:click={runIt}>200 öğeyi oynat</Button>
      <output class="result">{() => $result}</output>
    </Stack>
  </Stack>
}
`
const STAGGER_CSS = `.dots { display: grid; grid-template-columns: repeat(20, minmax(0, 1fr)); gap: 3px; }
.dot { aspect-ratio: 1; border-radius: 30%; }
.tone-1 { background: var(--m-cat-1); } .tone-2 { background: var(--m-cat-2); } .tone-3 { background: var(--m-cat-3); } .tone-4 { background: var(--m-cat-4); }
.tone-5 { background: var(--m-cat-5); } .tone-6 { background: var(--m-cat-6); } .tone-7 { background: var(--m-cat-7); } .tone-8 { background: var(--m-cat-8); }
.result { font-size: .875rem; font-variant-numeric: tabular-nums; }
`

const OLD: Record<string, string> = { "global-control": "global-denetim", "one-engine": "tek-motor", "presets": "keyframe-galerisi", "timeline-editor": "zaman-cizelgesi", "curve-editor": "egri-editoru", "stagger-200": "stagger-200" }

export default function Animation(props: { params?: { rest?: string } }) {
  // the six engine pages are one page now: an old address opens it at its section
  const at = OLD[(props.params?.rest ?? "").split("/")[0] ?? ""]
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  const params = at ? { rest: "engine" } : props.params
  const RENDER: Record<string, () => unknown> = {
    "engine": () => <>
      <CodePanel id="global-denetim" step={1} title="Global denetim" text={<p><code>motion.config</code> uygulamadaki her animasyonu tek yerden yönetir: hız, tümünü durdur, azaltılmış hareket, karakter ve yavaş çekim; ayar kalıcıdır. <code>frameMonitor</code> fps, düşen kareleri ve uzun görevleri canlı ölçer; saf CSS animasyonları da aynı denetime uyar.</p>}>
        <div class="cp-tall"><ExampleIde label="Global denetim" files={[{ name: "GlobalControl.tsx", code: CONTROL_TSX }, { name: "control.css", code: CONTROL_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="tek-motor" step={2} title="Tek motor" text={<p>Aynı <code>timeline</code> üç farklı hedefi oynatır: bir kart (DOM, WAAPI), <code>canvas2d</code> ile çizilen bir dalga ve <code>webgl</code> ile shader uniform'larına giden bir gradyan. Tek Duraklat düğmesi ve hız kaydırıcısı (<code>playbackRate</code>) üçünü birden yönetir.</p>}>
        <div class="cp-tall"><ExampleIde label="Tek motor" files={[{ name: "OneEngine.tsx", code: ONE_TSX }, { name: "engine.css", code: ONE_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="keyframe-galerisi" step={3} title="Keyframe galerisi" text={<p><code>installPresets()</code> hazır keyframe'leri kaydeder, sonra <code>animate(el, "pop")</code> adla oynatır. Döngüler ikinci tıklamada durur; hepsi transform, opacity ve filter kullanır, compositor'da çalışır.</p>}>
        <div class="cp-tall"><ExampleIde label="Keyframe galerisi" files={[{ name: "KeyframeGallery.tsx", code: GALLERY_TSX }, { name: "gallery.css", code: GALLERY_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="zaman-cizelgesi" step={4} title="Zaman çizelgesi düzenleyici" text={<p>Her adım <code>{'timeline().add(el, "fadeDown", { at, duration })'}</code> ile kendi anında başlar. Çubukları sürükle (ya da odaklayıp oklarla kaydır), oynat, ters çevir; seek kaydırıcısı <code>tl.seek(ms)</code> ile zamanı doğrudan ayarlar.</p>}>
        <div class="cp-tall"><ExampleIde label="Zaman çizelgesi düzenleyici" files={[{ name: "TimelineEditor.tsx", code: TIMELINE_TSX }, { name: "timeline.css", code: TIMELINE_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="egri-editoru" step={5} title="Eğri editörü" text={<p>Tutamaçları sürükle: <code>ease("cubic-bezier(…)")</code> eğriyi anında çizer. Adlı eğriler de seçilebilir; yay ve sekme fizikten hesaplanır (<code>springEase</code>) ve CSS <code>linear()</code> olarak WAAPI'ye gider.</p>}>
        <div class="cp-tall"><ExampleIde label="Eğri editörü" files={[{ name: "CurveEditor.tsx", code: CURVE_TSX }, { name: "curve.css", code: CURVE_CSS }]} /></div>
      </CodePanel>
      <CodePanel id="stagger-200" step={6} title="200 öğe stagger" text={<p>200 nokta tek <code>timeline</code> adımında, <code>{'stagger(4, { grid: [20, 10], from: "center" })'}</code> ile ortadan dışa doğru açılır. Başlatma süresi, düşen kareler ve uzun görevler <code>frameMonitor</code> ile ölçülür.</p>}>
        <ExampleIde label="200 öğe stagger" files={[{ name: "Stagger200.tsx", code: STAGGER_TSX }, { name: "dots.css", code: STAGGER_CSS }]} />
      </CodePanel>
    </>,
    "keyframes-css": () => <Demo wide title="Keyframe'ler → tek CSS dosyası" desc="keyframesCss() (ya da tools/gen-motion-css.js) kayıtlardan @keyframes ve .m-anim-* sınıfları üretir; azaltılmış harekette hemen biter.">
    <CodeView code={keyframesCss({ names: ["fadeUp", "pop", "spin"] }).trim()} lang="css" copy />
  </Demo>,
  }
  return <Hub section="/animation" topics={TOPICS} kicker="Hareket" title="Animasyon motoru" lead="Tek keyframe motoru: değer katmanı hedeften bağımsız; DOM (WAAPI), CSS değişkeni, canvas, WebGL ve düz nesneler aynı timeline'da oynar. Tek saat, global hız, durdurma ve 'hareketi azalt' her animasyona — saf CSS animasyonlarına bile — ulaşır." render={RENDER} params={params} />
}
