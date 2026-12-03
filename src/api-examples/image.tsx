// API examples of march/image (the image-editing engine), march/image/looks and march/image/samples. Layout and rules:
// tools/api-examples.js. Each `run` is a small live demo of its `code`, on a demo photo March draws in code.
import { signal, effect } from "march";
import {
  canDecode, canEncode, captureFrame, cloneRaster, collage, COLLAGE_TEMPLATES, cssPreview, decodePreset, defineOp, defOf, download, drawRaster,
  encodePreset, ensureOps, exportImage, exportSrcset, fromPixels, gaussian, getOp, glView, hexOf, histogram, imageDoc, imageFiles, inert,
  lanczosResize, loadImage, loadRaster, lutOf, makeCanvas, opOf, opTypes, parseCube, predictSize, raster, rasterFrom, rasterToCanvas, readMeta,
  render, renderAsync, resample, sampleColor, srcsetAttr, supportsP3, toCube, toPixels, type Raster,
} from "march/image";
import { LOOKS, look, randomLook } from "march/image/looks";
import { OP_TYPES } from "march/image/ops";
import { SAMPLES, samplePhoto, samplePhotoUrl, type SampleId } from "march/image/samples";
import { exposure } from "march/image/ops/exposure";
import { contrast } from "march/image/ops/contrast";
import { saturation } from "march/image/ops/saturation";
import { vignette } from "march/image/ops/vignette";
import { Button, Segmented, Slider } from "march/ui";
import { Picture } from "march/components/media/picture";
import { examples } from "./types.ts";
import { Out, Log, Row } from "./_kit.tsx";
import "./image.css";
export { default as SIG } from "./image.sig.gen.ts";

/** A small demo photo as a raster (cached per id). */
const cache = new Map<string, Raster>();
function photo(id: SampleId = "landscape", width = 240): Raster {
  const key = `${id}:${width}`;
  let r = cache.get(key);
  if (!r) { r = rasterFrom(samplePhoto(id, width)); cache.set(key, r); }
  return r;
}
/** A raster on a canvas with a caption; `r` may be a live accessor. */
function Shot(props: { r: Raster | null | (() => Raster | null); label?: string | (() => string) }) {
  const c = makeCanvas(1, 1) as HTMLCanvasElement;
  effect(() => { const r = typeof props.r === "function" ? props.r() : props.r; if (r) drawRaster(r, c); });
  return <figure class="sc-ex-img-shot">{c}{props.label ? <figcaption>{props.label}</figcaption> : null}</figure>
}
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

export default examples({
  "march/image": {
    canDecode: {
      code: `if (await canDecode("image/avif")) accept.push(".avif")   // HEIC: Safari only`,
      run: () => {
        const lines = signal<string[]>([])
        void Promise.all(["image/webp", "image/avif", "image/heic"].map(async (t) => `${t}: ${(await canDecode(t)) ? "açılır" : "açılmaz"}`)).then((l) => lines.set(l))
        return <Log lines={lines} label="Bu tarayıcı" />
      },
    },
    canEncode: {
      code: `const type = (await canEncode("image/avif")) ? "image/avif" : "image/webp"`,
      run: () => {
        const lines = signal<string[]>([])
        void Promise.all((["image/png", "image/jpeg", "image/webp", "image/avif"] as const).map(async (t) => `${t}: ${(await canEncode(t)) ? "kaydedilir" : "yok"}`)).then((l) => lines.set(l))
        return <Log lines={lines} label="Kodlayıcılar" />
      },
    },
    captureFrame: {
      code: `const stream = await navigator.mediaDevices.getUserMedia({ video: true })
const canvas = await captureFrame(stream)   // one frame, then loadRaster(canvas)`,
      run: () => {
        const shot = signal<Raster | null>(null), msg = signal("Bir video öğesinden kare alınır (kamera izni istemeden).")
        const grab = async () => {
          const v = document.createElement("video")
          v.muted = true
          v.srcObject = (samplePhoto("city", 240) as HTMLCanvasElement).captureStream?.(1) ?? null
          if (!v.srcObject) { msg.set("Bu tarayıcı tuvalden akış veremiyor."); return }
          await v.play()
          shot.set(rasterFrom(await captureFrame(v)))
          msg.set("Kare alındı")
        }
        return <div class="sc-ex-img-stack"><Row><Button size="sm" onClick={grab}>Kare al</Button><Out label="Durum" value={msg} /></Row><Shot r={shot} /></div>
      },
    },
    cloneRaster: {
      code: `const copy = cloneRaster(r)   // its own pixels: change one, the other stays`,
      run: () => {
        const a = photo(), b = cloneRaster(a)
        for (let i = 0; i < b.data.length; i += 4) b.data[i] = 0
        return <div class="sc-ex-img-row"><Shot r={a} label="Asıl" /><Shot r={b} label="Kopyada kırmızı sıfır" /></div>
      },
    },
    collage: {
      code: `const out = collage([a, b, c], "big-2", { width: 600, height: 400, gap: 8, radius: 12, background: "#fff" })`,
      play: { options: [{ key: "template", label: "Şablon", default: "big-2", options: ["2-up", "3-up", "grid-2x2", "big-2", "strip", "polaroid"].map((v) => ({ value: v, label: v })) }, { key: "gap", label: "Boşluk", default: 6, min: 0, max: 20, step: 1, unit: "px" }] },
      run: (p: { values: { template: string; gap: number } }) => {
        const pics = SAMPLES.map((s) => photo(s.id, 200))
        return <Shot r={() => collage(pics, p.values.template, { width: 360, height: 240, gap: p.values.gap, radius: 10, background: "#ffffff" })} />
      },
    },
    COLLAGE_TEMPLATES: {
      code: `COLLAGE_TEMPLATES.map((t) => t.id)   // ["2-up", "2-stack", "3-up", "grid-2x2", …]`,
      run: () => <Out label="Şablonlar" value={COLLAGE_TEMPLATES.map((t) => t.id).join(", ")} />,
    },
    cssPreview: {
      code: `img.style.filter = cssPreview(doc.ops()) ?? "none"   // instant, approximate; null: an op has no CSS form`,
      run: () => {
        const ops = [exposure(0.4), contrast(25), saturation(30)]
        const css = cssPreview(ops) ?? "none"
        return <div class="sc-ex-img-stack"><div style={{ filter: css }}><Picture src={samplePhotoUrl("food", 320)} alt="Kahvaltı" class="sc-ex-img-pic" /></div><Out label="filter" value={css} /></div>
      },
    },
    decodePreset: {
      code: `const { name, ops } = decodePreset("m1.eyJuIjoi…")   // a shared look back into ops`,
      run: () => {
        const code = encodePreset([exposure(0.3), contrast(20)], "Sabah")
        const back = decodePreset(code)
        return <div class="sc-ex-img-stack"><Out label="Kod" value={code} /><Out label="Ad" value={back.name ?? ""} /><Out label="İşlemler" value={back.ops.map((o) => o.type).join(", ")} /></div>
      },
    },
    defineOp: {
      code: `export const POP = defineOp<{ amount: number }>({
  type: "pop", kind: "color", defaults: { amount: 0 },
  params: { amount: { min: 0, max: 1, default: 0 } },
  identity: (p) => !p.amount,
  color: (rgb, p) => { for (let k = 0; k < 3; k++) rgb[k] = rgb[k] ** (1 - p.amount * 0.4) },
})
const pop = (amount: number) => opOf(POP, { amount })`,
      play: { options: [{ key: "amount", label: "Miktar", default: 0.6, min: 0, max: 1, step: 0.05 }] },
      run: (p: { values: { amount: number } }) => {
        const POP = defineOp<{ amount: number }>({ type: "example-pop", kind: "color", defaults: { amount: 0 }, identity: (q) => !q.amount, color: (rgb, q) => { for (let k = 0; k < 3; k++) rgb[k] = Math.max(0, rgb[k]!) ** (1 - q.amount * 0.4) } })
        return <Shot r={() => render(photo("city"), [opOf(POP, { amount: p.values.amount })])} label="Kendi işleminiz" />
      },
    },
    defOf: {
      code: `defOf(exposure(1))?.kind   // "color": the implementation an op value carries`,
      run: () => <Out label="kind" value={`${defOf(exposure(1))?.kind} · ${defOf(vignette(30))?.kind}`} />,
    },
    download: {
      code: `download(await exportImage(r, { type: "image/webp" }), "photo.webp")`,
      run: () => <Button size="sm" onClick={async () => download(await exportImage(photo("landscape", 640), { type: "image/jpeg", quality: 0.85 }), "altin-saat.jpg")}>JPEG indir</Button>,
    },
    drawRaster: {
      code: `drawRaster(r, canvas)   // sized to the raster, in its colour space`,
      run: () => <Shot r={photo("portrait")} label="drawRaster" />,
    },
    encodePreset: {
      code: `const code = encodePreset(doc.ops(), "Sabah")   // "m1.…": share as a link or a text`,
      play: { options: [{ key: "ev", label: "Pozlama", default: 0.3, min: -1, max: 1, step: 0.1 }] },
      run: (p: { values: { ev: number } }) => <Out label="Kod" value={() => encodePreset([exposure(p.values.ev), contrast(15)], "Sabah")} />,
    },
    ensureOps: {
      code: `const edit = JSON.parse(saved)          // plain { type, params } values
await ensureOps(edit.ops)                 // loads the built-in ops it names
const out = render(r, edit.ops)`,
      run: () => {
        const out = signal<Raster | null>(null)
        const saved = JSON.parse(JSON.stringify([exposure(0.5), saturation(-60)]))
        void import("march/image/ops").catch(() => null).then(() => ensureOps(saved)).then(() => out.set(render(photo("food"), saved)))
        return <Shot r={out} label="Kaydedilmiş düzenleme" />
      },
    },
    exportImage: {
      code: `const blob = await exportImage(r, { type: "image/webp", quality: 0.8, width: 1080 })
const small = await exportImage(r, { type: "image/jpeg", maxBytes: 200_000 })   // best quality under 200 KB`,
      play: { options: [{ key: "type", label: "Biçim", default: "image/jpeg", options: [{ value: "image/jpeg", label: "JPEG" }, { value: "image/webp", label: "WebP" }, { value: "image/png", label: "PNG" }] }, { key: "quality", label: "Kalite", default: 0.8, min: 0.1, max: 1, step: 0.05 }] },
      run: (p: { values: { type: "image/jpeg" | "image/webp" | "image/png"; quality: number } }) => {
        const size = signal("…")
        effect(() => { const { type, quality } = p.values; void exportImage(photo("landscape", 640), { type, quality }).then((b) => size.set(kb(b.size))).catch(() => size.set("bu tarayıcıda yok")) })
        return <Out label="Dosya" value={size} />
      },
    },
    exportSrcset: {
      code: `const files = await exportSrcset(r, [320, 640, 960], { type: "image/webp" })
<img srcset={srcsetAttr(files)} sizes="100vw" />`,
      run: () => {
        const lines = signal<string[]>([])
        void exportSrcset(photo("city", 960), [240, 480, 960], { type: "image/jpeg", quality: 0.8 }).then((f) => lines.set(f.map((x) => `${x.width} × ${x.height}: ${kb(x.blob.size)}`)))
        return <Log lines={lines} label="Dosyalar" />
      },
    },
    fromPixels: {
      code: `const r = fromPixels(ctx.getImageData(0, 0, w, h))   // 8-bit → linear floats`,
      run: () => {
        const c = samplePhoto("food", 120) as HTMLCanvasElement
        const r = fromPixels(c.getContext("2d")!.getImageData(0, 0, c.width, c.height))
        return <Out label="İlk piksel (doğrusal)" value={[...r.data.slice(0, 3)].map((v) => v.toFixed(3)).join(", ")} />
      },
    },
    gaussian: {
      code: `const soft = gaussian(r, 6)   // sigma in px, linear light: no dark halos`,
      play: { options: [{ key: "sigma", label: "Sigma", default: 4, min: 0, max: 16, step: 0.5, unit: "px" }] },
      run: (p: { values: { sigma: number } }) => <Shot r={() => gaussian(photo("city"), p.values.sigma)} />,
    },
    getOp: {
      code: `getOp("exposure")?.params?.amount   // { min: -5, max: 5, … }: build sliders from it`,
      run: () => { const s = getOp("exposure")?.params?.amount as { min: number; max: number } | undefined; return <Out label="exposure" value={s ? `${s.min} … ${s.max}` : "—"} /> },
    },
    glView: {
      code: `const gl = glView(canvas)              // null without WebGL2
gl?.setImage(r); gl?.setLut(lutOf(ops)); gl?.draw()`,
      play: { options: [{ key: "sat", label: "Doygunluk (GPU)", default: 40, min: -100, max: 100, step: 1 }] },
      run: (p: { values: { sat: number } }) => {
        const c = makeCanvas(1, 1) as HTMLCanvasElement
        const gl = glView(c)
        if (!gl) return <Out label="WebGL2" value="yok" />
        gl.setImage(photo("food", 320))
        effect(() => { gl.setLut(lutOf([saturation(p.values.sat)])); gl.draw() })
        return <figure class="sc-ex-img-shot">{c}<figcaption>GPU'da LUT</figcaption></figure>
      },
    },
    hexOf: {
      code: `hexOf(sampleColor(r, x, y, 2))   // "#f2b77a"`,
      run: () => <Out label="Gökyüzü" value={hexOf(sampleColor(photo(), 120, 30, 2))} />,
    },
    histogram: {
      code: `const h = histogram(r)   // { r, g, b, l: 256 bins, clipLow, clipHigh }`,
      run: () => {
        const h = histogram(photo())
        const max = Math.max(...h.l)
        return <div class="sc-ex-img-stack">
          <div class="sc-ex-img-bars" aria-hidden="true">{[...h.l].filter((_, i) => i % 4 === 0).map((c) => <span style={{ blockSize: `${(c / max) * 100}%` }} />)}</div>
          <Out label="Kırpılan parlak" value={`${(h.clipHigh * 100).toFixed(1)} %`} />
        </div>
      },
    },
    imageDoc: {
      code: `const doc = imageDoc()
doc.set("exposure", { amount: 0.5 }, { merge: true, make: () => exposure() })   // a slider drag: one undo step
await doc.undo()
const json = doc.toJSON()`,
      run: () => {
        const doc = imageDoc()
        return <div class="sc-ex-img-stack">
          <Slider value={0} min={-2} max={2} step={0.1} aria-label="Pozlama" onChange={(v: number) => doc.set("exposure", { amount: v }, { merge: true, make: () => exposure() })} />
          <Row><Button size="sm" onClick={() => void doc.undo()} disabled={() => !doc.canUndo()}>Geri al</Button><Button size="sm" onClick={() => void doc.redo()} disabled={() => !doc.canRedo()}>Yinele</Button></Row>
          <Shot r={() => render(photo(), doc.ops())} />
          <Out label="JSON" value={() => JSON.stringify(doc.ops().map((o) => ({ type: o.type, params: o.params })))} />
        </div>
      },
    },
    imageFiles: {
      code: `zone.addEventListener("drop", (e) => { e.preventDefault(); const [file] = imageFiles(e) })
window.addEventListener("paste", (e) => imageFiles(e))`,
      run: () => {
        const lines = signal<string[]>(["Bu alana bir görsel bırak ya da yapıştır"])
        const take = (e: DragEvent | ClipboardEvent) => { e.preventDefault(); const f = imageFiles(e); lines.set(f.length ? f.map((x) => `${x.name} · ${kb(x.size)}`) : ["Görsel yok"]) }
        return <div tabindex="0" class="sc-ex-img-stack" onDragOver={(e: DragEvent) => e.preventDefault()} onDrop={take} onPaste={take}><Log lines={lines} label="Dosyalar" /></div>
      },
    },
    inert: {
      code: `inert(exposure(0))   // true: the pipeline skips it`,
      run: () => <Out label="inert" value={`exposure(0): ${inert(exposure(0))} · exposure(1): ${inert(exposure(1))} · kapalı: ${inert({ ...exposure(1), on: false })}`} />,
    },
    lanczosResize: {
      code: `const thumb = lanczosResize(r, 160, 107)   // sharp downscale, no moiré`,
      play: { options: [{ key: "w", label: "Genişlik", default: 120, min: 40, max: 240, step: 10, unit: "px" }] },
      run: (p: { values: { w: number } }) => <Shot r={() => { const r = photo("city"); return lanczosResize(r, p.values.w, Math.round((r.height * p.values.w) / r.width)) }} />,
    },
    loadImage: {
      code: `const img = await loadImage(file)   // EXIF upright; img.meta.gps tells if it had a location`,
      run: () => {
        const out = signal("…")
        void fetch(samplePhotoUrl("portrait", 300)).then((r) => r.blob()).then((b) => loadImage(b)).then((i) => out.set(`${i.width} × ${i.height}, ${i.type}, ${kb(i.bytes)}`))
        return <Out label="Yüklendi" value={out} />
      },
    },
    loadRaster: {
      code: `const r = await loadRaster(file, { maxSide: 2048 })`,
      run: () => {
        const r = signal<Raster | null>(null)
        void loadRaster(samplePhotoUrl("food", 400), { maxSide: 200 }).then((x) => r.set(x))
        return <Shot r={r} label="maxSide 200" />
      },
    },
    lutOf: {
      code: `const lut = lutOf([exposure(0.3), contrast(20)])   // 33³ table: GPU texture or .cube`,
      run: () => <Out label="LUT" value={(() => { const l = lutOf([exposure(0.3), contrast(20)]); return `${l.size}³ = ${l.data.length / 3} renk` })()} />,
    },
    makeCanvas: {
      code: `const c = makeCanvas(256, 256)   // OffscreenCanvas inside a worker`,
      run: () => <Out label="Tür" value={makeCanvas(4, 4).constructor.name} />,
    },
    opOf: {
      code: `const op = opOf(EXPOSURE, { amount: 1 })   // what exposure(1) returns`,
      run: () => <Out label="JSON" value={JSON.stringify(exposure(1))} />,
    },
    opTypes: {
      code: `opTypes()   // every op registered so far (imported or loaded)`,
      run: () => <Out label="Kayıtlı" value={opTypes().join(", ")} />,
    },
    parseCube: {
      code: `const lut = parseCube(await file.text())   // .cube 3D LUT (Resolve, Photoshop…)`,
      run: () => {
        const text = toCube(lutOf([saturation(-100)], 5), "Siyah beyaz")
        const lut = parseCube(text)
        return <Out label="Okundu" value={`${lut.title}: ${lut.size}³`} />
      },
    },
    predictSize: {
      code: `await predictSize(r, { type: "image/webp", quality: 0.8, width: 1600 })   // bytes, ±15 %`,
      play: { options: [{ key: "quality", label: "Kalite", default: 0.8, min: 0.1, max: 1, step: 0.05 }] },
      run: (p: { values: { quality: number } }) => {
        const est = signal("…")
        effect(() => { const q = p.values.quality; void predictSize(photo("landscape", 640), { type: "image/jpeg", quality: q, width: 1600 }).then((n) => est.set(kb(n))) })
        return <Out label="1600 px JPEG" value={est} />
      },
    },
    raster: {
      code: `const blank = raster(800, 600)   // transparent, linear RGBA floats`,
      run: () => { const r = raster(4, 3); return <Out label="Raster" value={`${r.width} × ${r.height}, ${r.data.length} sayı, ${r.space}`} /> },
    },
    rasterFrom: {
      code: `const r = rasterFrom(imgOrCanvas, { maxSide: 1024 })`,
      run: () => <Shot r={rasterFrom(samplePhoto("portrait", 400), { maxSide: 160 })} label="maxSide 160" />,
    },
    rasterToCanvas: {
      code: `document.body.append(rasterToCanvas(out))`,
      run: () => <figure class="sc-ex-img-shot">{rasterToCanvas(render(photo("food"), [vignette(60)]))}<figcaption>Yeni tuval</figcaption></figure>,
    },
    readMeta: {
      code: `const meta = await readMeta(file)   // { orientation, make, model, date, gps, personal }`,
      run: () => {
        const out = signal("…")
        void fetch(samplePhotoUrl("city", 200)).then((r) => r.blob()).then(readMeta).then((m) => out.set(JSON.stringify(m)))
        return <Out label="EXIF" value={out} />
      },
    },
    render: {
      code: `const out = render(source, [exposure(0.3), contrast(20), vignette(-30)])   // the source stays as it was`,
      play: { options: [{ key: "ev", label: "Pozlama", default: 0.3, min: -2, max: 2, step: 0.1, unit: "EV" }, { key: "vig", label: "Vinyet", default: -30, min: -100, max: 100, step: 5 }] },
      run: (p: { values: { ev: number; vig: number } }) => <div class="sc-ex-img-row"><Shot r={photo()} label="Kaynak" /><Shot r={() => render(photo(), [exposure(p.values.ev), contrast(20), vignette(p.values.vig)])} label="Sonuç" /></div>,
    },
    renderAsync: {
      code: `const ctrl = new AbortController()
const out = await renderAsync(big, ops, { signal: ctrl.signal })   // in slices; null when aborted`,
      run: () => {
        const out = signal<Raster | null>(null), took = signal("…")
        const t0 = performance.now()
        void renderAsync(photo("landscape", 640), [exposure(0.2), saturation(25), vignette(-40)]).then((r) => { out.set(r); took.set(`${Math.round(performance.now() - t0)} ms`) })
        return <div class="sc-ex-img-stack"><Shot r={out} /><Out label="Süre" value={took} /></div>
      },
    },
    resample: {
      code: `const small = resample(r, 64, 43)   // fast bilinear / box (previews)`,
      run: () => <Shot r={resample(photo("city"), 48, 32)} label="48 × 32" />,
    },
    sampleColor: {
      code: `const [r, g, b] = sampleColor(raster, x, y, 2)   // a 5 × 5 average, linear`,
      run: () => { const hex = hexOf(sampleColor(photo("food"), 100, 120, 2)); return <Row><span class="sc-ex-img-swatch" style={{ background: hex }} /><Out label="Renk" value={hex} /></Row> },
    },
    srcsetAttr: {
      code: `<img srcset={srcsetAttr(files)} sizes="(max-width: 40rem) 100vw, 40rem" />`,
      run: () => <Out label="srcset" value={srcsetAttr([{ width: 480, url: "a.webp" }, { width: 960, url: "b.webp" }])} />,
    },
    supportsP3: {
      code: `const space = supportsP3() ? "display-p3" : "srgb"`,
      run: () => <Out label="Geniş renk" value={supportsP3() ? "Display-P3" : "sRGB"} />,
    },
    toCube: {
      code: `download(new Blob([toCube(lutOf(doc.ops()), "My look")]), "my-look.cube")`,
      run: () => <Out label=".cube" value={toCube(lutOf([contrast(20)], 2), "Kontrast").split("\n").slice(0, 4).join(" ⏎ ")} />,
    },
    toPixels: {
      code: `ctx.putImageData(new ImageData(toPixels(r), r.width, r.height), 0, 0)`,
      run: () => { const px = toPixels(photo("food", 60)); return <Out label="İlk piksel (8 bit)" value={[...px.slice(0, 4)].join(", ")} /> },
    },
  },
  "march/image/looks": {
    look: {
      code: `doc.replace(look("cinematic", 0.7))   // the look's ops at 70 %`,
      play: { options: [{ key: "id", label: "Görünüm", default: "cinematic", options: LOOKS.slice(0, 6).map((l) => ({ value: l.id, label: l.label })) }, { key: "strength", label: "Güç", default: 70, min: 0, max: 100, step: 5, unit: "%" }] },
      run: (p: { values: { id: string; strength: number } }) => <Shot r={() => render(photo("portrait"), look(p.values.id, p.values.strength / 100))} />,
    },
    LOOKS: {
      code: `LOOKS.map((l) => <FilterThumb label={l.label} ops={l.ops} />)`,
      run: () => <div class="sc-ex-img-row">{LOOKS.slice(0, 8).map((l) => <Shot r={render(photo("landscape", 120), l.ops)} label={l.label} />)}</div>,
    },
    randomLook: {
      code: `const surprise = randomLook(Date.now())   // a random harmonious look (daily challenge)`,
      run: () => {
        const seed = signal(7)
        return <div class="sc-ex-img-stack"><Row><Button size="sm" onClick={() => seed.update((s) => s + 1)}>Başka bir görünüm</Button></Row><Shot r={() => render(photo("city"), randomLook(seed()).ops)} label={() => randomLook(seed()).label} /></div>
      },
    },
  },
  "march/image/ops": {
    OP_TYPES: {
      code: `await ensureOps(OP_TYPES.map((type) => ({ type, params: {} })))   // load every built-in op`,
      run: () => <Out label={`${OP_TYPES.length} işlem`} value={OP_TYPES.join(", ")} />,
    },
  },
  "march/image/samples": {
    samplePhoto: {
      code: `const canvas = samplePhoto("landscape", 1200)   // drawn in code: no licence to track`,
      play: { options: [{ key: "id", label: "Sahne", default: "landscape", options: SAMPLES.map((s) => ({ value: s.id, label: s.title })) }] },
      run: (p: { values: { id: SampleId } }) => <Shot r={() => rasterFrom(samplePhoto(p.values.id, 240))} />,
    },
    samplePhotoUrl: {
      code: `<Picture src={samplePhotoUrl("food", 600)} alt="Kahvaltı" />`,
      run: () => <Picture src={samplePhotoUrl("food", 320)} alt="Kahvaltı" class="sc-ex-img-pic" />,
    },
    SAMPLES: {
      code: `SAMPLES.map((s) => s.id)   // ["landscape", "portrait", "city", "food"]`,
      run: () => {
        const id = signal<SampleId>("landscape")
        return <div class="sc-ex-img-stack"><Segmented value={id} onChange={(v: SampleId) => id.set(v)} options={SAMPLES.map((s) => ({ value: s.id, label: s.title }))} aria-label="Sahne" /><Shot r={() => photo(id())} /></div>
      },
    },
  },
})
