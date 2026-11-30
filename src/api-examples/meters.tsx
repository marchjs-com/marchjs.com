// API examples of march/audio, the one audio source behind the meters and audio views (their own examples: data.tsx
// for Gauge, Odometer, LevelMeter). Layout and rules: tools/api-examples.js. Each `run` is a small live demo of its `code`.
import { signal, onCleanup } from "march";
import { LevelMeter } from "march/data";
import { audioContext, audioSource, isAudioSource, kWeighting, loudness, lufs, LUFS_FLOOR, mediaChain, toAudioSource } from "march/audio";
import { Button, Segmented, Slider, Spectrum } from "march/ui";
import { examples } from "./types.ts";
import { Out, Row } from "./_kit.tsx";
export { default as SIG } from "./meters.sig.gen.ts";

export default examples({
  "march/audio": {
    audioSource: {
      code: `const demo = audioSource("demo")   // a synthesized loop: no file, no permission
await demo.start()                 // from a click
<Spectrum source={demo} />
demo.level() · demo.bands().bass · demo.channels()`,
      run: () => {
        const demo = audioSource("demo", { audible: true })
        onCleanup(() => demo.stop())
        return <div>
          <Row>
            <Button onClick={() => void (demo.active() ? demo.stop() : demo.start())}>{() => (demo.active() ? "Durdur" : "▶ Demo müziği")}</Button>
            <Out label="level" value={() => demo.level().toFixed(2)} />
            <Out label="bass" value={() => demo.bands().bass.toFixed(2)} />
          </Row>
          <Spectrum source={demo} height={80} />
        </div>
      },
    },
    toAudioSource: {
      code: `const src = toAudioSource(props.source)   // a source stays; "demo", an element, a number… becomes one
src.use(root)
src.onUpdate(() => draw(src.level()))`,
      run: () => {
        const n = signal(0.4)
        const src = toAudioSource(() => n())
        return <Row><Slider value={n} onChange={(x: number) => n.set(x)} min={0} max={1} step={0.01} aria-label="Ses" /><LevelMeter source={src} label="Ses" /></Row>
      },
    },
    isAudioSource: {
      code: `isAudioSource(audioSource("demo"))   // true
isAudioSource("demo")                  // false`,
      run: () => <Row><Out label="audioSource(…)" value={String(isAudioSource(audioSource(() => 0)))} /><Out label={`"demo"`} value={String(isAudioSource("demo"))} /></Row>,
    },
    audioContext: {
      code: `const ctx = audioContext()   // the one shared AudioContext, or null without Web Audio`,
      run: () => <Out label="audioContext()" value={() => { const c = audioContext(); return c ? `${c.sampleRate} Hz, ${c.state}` : "null" }} />,
    },
    mediaChain: {
      code: `const chain = mediaChain(video)!          // input → output → speakers
const eq = audioContext()!.createBiquadFilter()
chain.input.disconnect(chain.output)
chain.input.connect(eq).connect(chain.output)   // meters read output: they show the EQ'd sound`,
      run: () => <Out label="mediaChain" value="bir <audio> / <video> öğesinin ses yolu: { input, output }" />,
    },
    loudness: {
      code: `const lu = loudness(audioSource("demo"))   // LUFS, as a streaming / broadcast meter reads it
lu.momentary() · lu.shortTerm() · lu.integrated() · lu.correlation() · lu.reset()`,
      run: () => {
        const demo = audioSource("demo", { audible: true })
        const lu = loudness(demo)
        onCleanup(() => demo.stop())
        const f = (v: number) => `${v.toFixed(1)} LUFS`
        return <div>
          <Row>
            <Button onClick={() => void (demo.active() ? demo.stop() : demo.start())}>{() => (demo.active() ? "Durdur" : "▶ Demo müziği")}</Button>
            <Button variant="ghost" onClick={() => lu.reset()}>reset()</Button>
          </Row>
          <Row>
            <Out label="momentary" value={() => f(lu.momentary())} />
            <Out label="shortTerm" value={() => f(lu.shortTerm())} />
            <Out label="integrated" value={() => f(lu.integrated())} />
            <Out label="correlation" value={() => lu.correlation().toFixed(2)} />
          </Row>
        </div>
      },
    },
    lufs: {
      code: `lufs(1)      // -0.691: a full-scale sum of mean squares
lufs(0.01)   // -20.691
lufs(0)      // -70 (LUFS_FLOOR)`,
      run: () => {
        const p = signal(0.01)
        return <Row>
          <Slider value={p} onChange={(x: number) => p.set(x)} min={0} max={1} step={0.001} aria-label="Güç (ortalama kare)" />
          <Out label={() => `lufs(${p()})`} value={() => lufs(p()).toFixed(2)} />
        </Row>
      },
    },
    LUFS_FLOOR: {
      code: `LUFS_FLOOR   // -70: the absolute gate; silence reads this
lu.momentary() <= LUFS_FLOOR   // nothing heard`,
      run: () => <Row><Out label="LUFS_FLOOR" value={String(LUFS_FLOOR)} /><Out label="lufs(0)" value={String(lufs(0))} /></Row>,
    },
    kWeighting: {
      code: `const [shelf, highPass] = kWeighting(48000)   // BS.1770 biquads: [b0, b1, b2, a1, a2] each`,
      run: () => {
        const rate = signal("48000")
        const r = () => kWeighting(Number(rate()))
        const fmt = (c: number[]) => c.map((x) => x.toFixed(4)).join(", ")
        return <div>
          <Segmented value={rate} onChange={(v: string) => rate.set(v)} options={["44100", "48000", "96000"]} aria-label="Örnekleme hızı" />
          <Row><Out label="shelf" value={() => fmt(r()[0])} /></Row>
          <Row><Out label="highPass" value={() => fmt(r()[1])} /></Row>
        </div>
      },
    },
  },
});
