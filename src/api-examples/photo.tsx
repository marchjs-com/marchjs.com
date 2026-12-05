// API examples of march/photo (the photo editor's parts: sliders, curves, histogram, crop, filters, the quick editor).
// Layout and rules: tools/api-examples.js. Each `run` is a small live demo of its `code`, on a demo photo March draws in code.
import { signal, effect } from "march";
import { drawRaster, histogram, makeCanvas, rasterFrom, render, type Raster } from "march/image";
import { look } from "march/image/looks";
import { samplePhoto, type SampleId } from "march/image/samples";
import { exposure } from "march/image/ops/exposure";
import { saturation } from "march/image/ops/saturation";
import { crop as cropOp } from "march/image/ops/crop";
import { crop, sliders, sun, undo } from "march/icons";
import { Picture } from "march/components/media/picture";
import { ImageHotspots } from "march/components/photo/image-hotspots";
import { appUrl } from "march/base";
import { Slider } from "march/ui";
import {
  AdjustSlider, CropBox, cropParams, CURVE_CHANNELS, CurveEditor, curvePoints, editorOps, FilterStrip, fitCrop, formatAdjust,
  formatFileSize, frameCoverScale, FULL_CROP, histogramOf, identityCurve, identityCurves, ImageEditor, ImageHistogram, ImageView,
  QUICK_ADJUSTMENTS, resizeCrop, splitOps, summarizeHistogram, swatch, thumbOf, ToolRail, ZoomPan,
  type CropRect, type CurveChannel, type CurvesParams,
} from "march/photo";
import { examples } from "./types.ts";
import { Out, Row } from "./_kit.tsx";
import "./photo.css";
export { default as SIG } from "./photo.sig.gen.ts";

/** A small demo photo as a raster (cached per id and width). */
const cache = new Map<string, Raster>();
function photo(id: SampleId = "landscape", width = 360): Raster {
  const key = `${id}:${width}`;
  let r = cache.get(key);
  if (!r) { r = rasterFrom(samplePhoto(id, width)); cache.set(key, r); }
  return r;
}
/** A raster on a canvas with a caption; `r` may be a live accessor. */
function Shot(props: { r: Raster | (() => Raster | null); label?: string }) {
  const c = makeCanvas(1, 1) as HTMLCanvasElement;
  effect(() => { const r = typeof props.r === "function" ? props.r() : props.r; if (r) drawRaster(r, c); });
  return <figure class="sc-ex-photo-shot">{c}{props.label ? <figcaption>{props.label}</figcaption> : null}</figure>
}
const pct = (n: number) => `${Math.round(n * 100)}%`;
const rectText = (r: CropRect) => `x ${pct(r.x)} · y ${pct(r.y)} · ${pct(r.w)} × ${pct(r.h)}${r.angle ? ` · ${r.angle}°` : ""}`;
const TOOLS = [
  { id: "crop", label: "Kırp", icon: crop, shortcut: "c" },
  { id: "adjust", label: "Ayarla", icon: sliders, shortcut: "a" },
  { id: "light", label: "Işık", icon: sun, shortcut: "l" },
  { id: "undo", label: "Geri al", icon: undo, disabled: true },
];
const S_CURVE: CurvesParams = { ...identityCurves(), rgb: [[0, 0], [0.25, 0.19], [0.75, 0.82], [1, 1]] };

export default examples({
  "march/photo": {
    AdjustSlider: {
      code: `<AdjustSlider label="Pozlama" bind:value={$ev} min={-5} max={5} step={0.01} unit="EV" onCommit={render} />`,
      play: { options: [
        { key: "gradient", label: "Boyalı iz", default: "", options: [{ value: "", label: "yok" }, { value: "temperature", label: "sıcaklık" }, { value: "tint", label: "ton" }, { value: "hue", label: "renk tonu" }] },
        { key: "centered", label: "Ortadan dolgu", default: true },
        { key: "parts", label: "Parçalar", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "value", label: "yalnız değer" }] },
      ] },
      run: (p: { values: { gradient: string; centered: boolean; parts: string } }) => {
        const ev = signal(0.6), commits = signal(0)
        return <div class="sc-ex-photo-stack">
          <AdjustSlider label="Pozlama" value={ev} onChange={ev.set} min={-5} max={5} step={0.01} unit="EV" onCommit={() => commits.update((n) => n + 1)}
            gradient={() => (p.values.gradient || undefined) as "hue" | undefined} centered={() => p.values.centered} parts={() => (p.values.parts === "value" ? ["value"] : true) as true} />
          <Out label="Tam çizim (onCommit)" value={commits} />
        </div>
      },
    },
    CURVE_CHANNELS: {
      code: `CURVE_CHANNELS   // ["rgb", "r", "g", "b"]`,
      run: () => <Out label="Kanallar" value={CURVE_CHANNELS.join(", ")} />,
    },
    CropBox: {
      code: `<CropBox bind:value={$crop} aspect={1} source={raster}><ImageView src={raster} compare="off" /></CropBox>`,
      play: { options: [
        { key: "aspect", label: "Oran", default: "free", options: [{ value: "free", label: "serbest" }, { value: "1", label: "1:1" }, { value: "1.5", label: "3:2" }] },
        { key: "shape", label: "Biçim", default: "rect", options: [{ value: "rect", label: "dikdörtgen" }, { value: "circle", label: "daire" }] },
        { key: "grid", label: "Kılavuz", default: "thirds", options: [{ value: "thirds", label: "üçler" }, { value: "golden", label: "altın oran" }, { value: "none", label: "yok" }] },
      ] },
      run: (p: { values: { aspect: string; shape: "rect" | "circle"; grid: "thirds" | "golden" | "none" } }) => {
        const r = photo("city", 640), c = signal<CropRect>({ ...FULL_CROP, x: 0.15, y: 0.1, w: 0.6, h: 0.7 })
        return <div class="sc-ex-photo-stack">
          {() => <CropBox value={c} onChange={c.set} source={r} aspect={p.values.aspect === "free" ? undefined : Number(p.values.aspect)} shape={p.values.shape} grid={p.values.grid} aria-label="Şehri kırp">
            <ImageView src={r} compare="off" alt="Gece şehir silueti" />
          </CropBox>}
          <Out label="Kırpma" value={() => rectText(c())} />
        </div>
      },
    },
    CurveEditor: {
      code: `<CurveEditor bind:value={$curves} bind:channel={$channel} histogram={histogram(raster)} onCommit={(v) => doc.set("curves", v)} />`,
      play: { options: [
        { key: "channels", label: "Kanal seçici", default: true },
        { key: "histogram", label: "Histogram", default: true },
        { key: "grid", label: "Izgara", default: "4", options: [{ value: "0", label: "yok" }, { value: "4", label: "4" }, { value: "8", label: "8" }] },
      ] },
      run: (p: { values: { channels: boolean; histogram: boolean; grid: string } }) => {
        const v = signal<CurvesParams>(S_CURVE), ch = signal<CurveChannel>("rgb"), src = photo("portrait", 360)
        return <div class="sc-ex-photo-side">
          {() => <CurveEditor value={v} onChange={v.set} channel={ch} setChannel={ch.set} channels={p.values.channels} histogram={p.values.histogram ? histogram(src) : null} grid={p.values.grid === "0" ? false : Number(p.values.grid)} />}
          <Out label="Kanal" value={ch} />
        </div>
      },
    },
    FULL_CROP: {
      code: `const $crop = { ...FULL_CROP }   // { x: 0, y: 0, w: 1, h: 1, angle: 0 }: the whole photo, upright`,
      run: () => <Out label="FULL_CROP" value={JSON.stringify(FULL_CROP)} />,
    },
    FilterStrip: {
      code: `<FilterStrip bind:value={$look} bind:strength={$amount} source={thumbOf(raster, 96)} onPreview={(l) => show(l)} />`,
      play: { options: [
        { key: "layout", label: "Düzen", default: "strip", options: [{ value: "strip", label: "şerit" }, { value: "grid", label: "ızgara" }] },
        { key: "slider", label: "Güç kaydırıcısı", default: true },
        { key: "original", label: "Orijinal öğesi", default: true },
      ] },
      run: (p: { values: { layout: "strip" | "grid"; slider: boolean; original: boolean } }) => {
        const r = photo("food", 480), thumb = thumbOf(r, 96), id = signal<string | null>("warm"), amount = signal(100)
        return <div class="sc-ex-photo-stack">
          <Shot r={() => render(r, look(id() ?? "", amount() / 100))} label="Seçilen görünüm" />
          {() => <FilterStrip source={thumb} value={id} onChange={id.set} strength={amount} onStrength={amount.set} layout={p.values.layout} slider={p.values.slider} original={p.values.original} />}
        </div>
      },
    },
    ImageEditor: {
      code: `<ImageEditor src={file} aspect={1} shape="circle" onDone={(blob, ops, state) => save(blob)} />`,
      play: { options: [
        { key: "shape", label: "Biçim", default: "rect", options: [{ value: "rect", label: "dikdörtgen" }, { value: "circle", label: "daire (avatar)" }] },
        { key: "start", label: "İlk adım", default: "crop", options: [{ value: "crop", label: "kırp" }, { value: "filter", label: "filtre" }, { value: "adjust", label: "ayarla" }] },
        { key: "size", label: "Tahmini boyut", default: true },
      ] },
      run: (p: { values: { shape: "rect" | "circle"; start: "crop" | "filter" | "adjust"; size: boolean } }) => {
        const src = samplePhoto("portrait", 800), done = signal<{ url: string; bytes: number } | null>(null)
        return <div class="sc-ex-photo-stack">
          <div class="sc-ex-photo-phone">{() => <ImageEditor src={src} aspect={p.values.shape === "circle" ? 1 : undefined} shape={p.values.shape} start={p.values.start} size={p.values.size} alt="Portre"
            onDone={(blob: Blob) => done.set({ url: URL.createObjectURL(blob), bytes: blob.size })} />}</div>
          {() => { const d = done(); return d ? <><Picture src={d.url} alt="Düzenlenmiş fotoğraf" class="sc-ex-photo-shot" /><Out label="Dosya" value={formatFileSize(d.bytes, "tr")} /></> : <Out label="Bitti'ye basınca" value="kaydedilen dosya burada görünür" /> }}
        </div>
      },
    },
    ImageHistogram: {
      code: `<ImageHistogram source={preview} mode="overlay" onClip={(side, on) => showClipping(side, on)} />`,
      play: { options: [
        { key: "mode", label: "Kip", default: "overlay", options: [{ value: "overlay", label: "bindirme" }, { value: "rgb", label: "RGB" }, { value: "luma", label: "parlaklık" }, { value: "channels", label: "kanallar" }] },
        { key: "clipping", label: "Kırpılma uyarıları", default: true },
      ] },
      run: (p: { values: { mode: "overlay" | "rgb" | "luma" | "channels"; clipping: boolean } }) => {
        const ev = signal(0.4)
        return <div class="sc-ex-photo-stack">
          <Slider value={0.4} min={-2} max={2} step={0.1} aria-label="Pozlama" onChange={(x: number) => ev.set(x)} />
          {() => <ImageHistogram source={render(photo("landscape", 240), [exposure(ev())])} mode={p.values.mode} clipping={p.values.clipping} />}
        </div>
      },
    },
    ImageHotspots: {
      code: `<ImageHotspots src="/room.jpg" alt="Salon" spots={[{ id: "lamp", x: 0.2, y: 0.3, title: "Lamba", price: "₺2.450" }]} />`,
      run: () => <ImageHotspots src={appUrl("media/dusk.jpg")} alt="Akşam manzarası" spots={[{ id: "sky", x: 0.25, y: 0.3, title: "Gün batımı baskısı", price: "₺640" }, { id: "hill", x: 0.65, y: 0.65, title: "Çerçeve: meşe" }]} />,
    },
    ImageView: {
      code: `<ImageView src={raster} ops={doc.ops} compare="split" alt="Gün batımı" />`,
      play: { options: [
        { key: "compare", label: "Karşılaştırma", default: "split", options: [{ value: "split", label: "bölünmüş" }, { value: "side", label: "yan yana" }, { value: "hold", label: "basılı tut" }, { value: "off", label: "kapalı" }] },
        { key: "zoom", label: "Yakınlaştırma", default: false },
      ] },
      run: (p: { values: { compare: "split" | "side" | "hold" | "off"; zoom: boolean } }) =>
        <div class="sc-ex-photo-stage">{() => <ImageView src={photo("landscape", 640)} ops={[exposure(0.4), saturation(35)]} compare={p.values.compare} zoom={p.values.zoom} alt="Gün batımı" />}</div>,
    },
    QUICK_ADJUSTMENTS: {
      code: `QUICK_ADJUSTMENTS.map((a) => a.id)   // the adjustments ImageEditor offers; pass your own list as \`adjustments\``,
      run: () => <Out label="Ayarlar" value={QUICK_ADJUSTMENTS.map((a) => a.id).join(", ")} />,
    },
    ToolRail: {
      code: `<ToolRail tools={[{ id: "crop", label: "Kırp", icon: crop, shortcut: "c" }, …]} bind:value={$tool} />`,
      play: { options: [
        { key: "orientation", label: "Yön", default: "vertical", options: [{ value: "vertical", label: "dikey" }, { value: "horizontal", label: "yatay" }] },
        { key: "labelMode", label: "Adlar", default: "hide", options: [{ value: "hide", label: "ipucunda" }, { value: "show", label: "altında" }, { value: "hover", label: "üzerine gelince" }] },
      ] },
      run: (p: { values: { orientation: "vertical" | "horizontal"; labelMode: "hide" | "show" | "hover" } }) => {
        const tool = signal("crop")
        return <Row><ToolRail tools={TOOLS} value={tool} onChange={tool.set} orientation={() => p.values.orientation} labelMode={() => p.values.labelMode} label="Araçlar" shortcuts={false} /><Out label="Etkin araç" value={tool} /></Row>
      },
    },
    ZoomPan: {
      code: `<ZoomPan bind:zoom={$zoom} max={8}><Picture source={canvas} /></ZoomPan>`,
      play: { options: [
        { key: "wheel", label: "Tekerlek", default: "zoom", options: [{ value: "zoom", label: "yakınlaştırır" }, { value: "scroll", label: "kaydırır" }] },
        { key: "pixelGrid", label: "Piksel ızgarası", default: true },
      ] },
      run: (p: { values: { wheel: "zoom" | "scroll"; pixelGrid: boolean } }) => {
        const c = samplePhoto("city", 480), zoom = signal<number | null>(null)
        return <div class="sc-ex-photo-stack">
          <div class="sc-ex-photo-stage"><ZoomPan zoom={zoom} setZoom={zoom.set} max={8} contentWidth={c.width} contentHeight={c.height} wheel={() => p.values.wheel} pixelGrid={() => p.values.pixelGrid}><Picture source={c} /></ZoomPan></div>
          <Out label="Yakınlaştırma" value={() => (zoom() == null ? "sığdır" : `${Math.round(zoom()! * 100)} %`)} />
        </div>
      },
    },
    cropParams: {
      code: `render(raster, [crop(cropParams($crop, raster.width, raster.height))])   // the frame as march/image crop params`,
      run: () => {
        const r = photo("city", 480), c: CropRect = { x: 0.1, y: 0.2, w: 0.5, h: 0.5, angle: 5 }
        return <Out label="Parametreler" value={JSON.stringify(cropParams(c, r.width, r.height), (_, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v))} />
      },
    },
    curvePoints: {
      code: `curvePoints(curves, "rgb")   // the channel's points, sorted and clamped to 0–1 (a straight line when empty)`,
      run: () => <Out label="rgb" value={JSON.stringify(curvePoints({ rgb: [[1.2, 1], [0.5, 0.6], [0, -0.1]] }, "rgb"))} />,
    },
    editorOps: {
      code: `const ops = editorOps({ crop: $crop, look: "warm", strength: 80, adjust: { exposure: 0.5 } }, { width: 800, height: 600 })`,
      run: () => {
        const ops = editorOps({ crop: { ...FULL_CROP, w: 0.8, h: 0.8 }, look: "warm", strength: 80, adjust: { exposure: 0.5, saturation: 20 } }, { width: 800, height: 600 })
        return <Out label="İşlemler" value={ops.map((o) => o.type).join(" → ")} />
      },
    },
    fitCrop: {
      code: `fitCrop({ x: 0.7, y: 0.7, w: 0.6, h: 0.6, angle: 0 }, { aspect: 1, ratio: 4 / 3 })   // back inside the photo`,
      run: () => <Out label="Sonuç" value={rectText(fitCrop({ x: 0.7, y: 0.7, w: 0.6, h: 0.6, angle: 0 }, { aspect: 1, ratio: 4 / 3 }))} />,
    },
    formatAdjust: {
      code: `formatAdjust(-0.5, { step: 0.01, unit: "EV" })   // "−0.50 EV"`,
      play: { options: [{ key: "v", label: "Değer", default: 12, min: -100, max: 100, step: 1 }] },
      run: (p: { values: { v: number } }) => <Row><Out label="Düz" value={() => formatAdjust(p.values.v)} /><Out label="EV" value={() => formatAdjust(p.values.v / 20, { step: 0.01, unit: "EV" })} /><Out label="%" value={() => formatAdjust(Math.abs(p.values.v), { unit: "%", signed: false })} /></Row>,
    },
    formatFileSize: {
      code: `formatFileSize(245760, "tr")   // "240 KB"`,
      run: () => <Row><Out label="245760" value={formatFileSize(245760, "tr")} /><Out label="3670016" value={formatFileSize(3670016, "tr")} /></Row>,
    },
    frameCoverScale: {
      code: `frameCoverScale(800, 600, 5)   // how much a 5° turned photo grows to still cover its frame`,
      play: { options: [{ key: "deg", label: "Açı", default: 5, min: -15, max: 15, step: 1, unit: "°" }] },
      run: (p: { values: { deg: number } }) => <Out label="Büyüme" value={() => `×${frameCoverScale(800, 600, p.values.deg).toFixed(3)}`} />,
    },
    histogramOf: {
      code: `const hg = histogramOf(raster)   // a Raster, an ImageData or a histogram → a histogram (null for none)`,
      run: () => { const hg = histogramOf(photo("landscape", 240)); return <Row><Out label="Piksel" value={hg?.total ?? 0} /><Out label="Kutular" value={hg?.l.length ?? 0} /></Row> },
    },
    identityCurve: {
      code: `identityCurve()   // [[0, 0], [1, 1]]: a straight line, no change`,
      run: () => <Out label="Eğri" value={JSON.stringify(identityCurve())} />,
    },
    identityCurves: {
      code: `const $curves = identityCurves()   // { rgb, r, g, b }: every channel straight`,
      run: () => <Out label="Kanallar" value={Object.keys(identityCurves()).join(", ")} />,
    },
    resizeCrop: {
      code: `resizeCrop($crop, 1, 1, 0.1, 0.1, { aspect: 1, ratio: 4 / 3 })   // drag the bottom-right handle by 10 %`,
      run: () => {
        const start: CropRect = { x: 0.2, y: 0.2, w: 0.4, h: 0.4, angle: 0 }
        return <div class="sc-ex-photo-stack"><Out label="Önce" value={rectText(start)} /><Out label="Sonra" value={rectText(resizeCrop(start, 1, 1, 0.1, 0.1, { aspect: 1, ratio: 4 / 3 }))} /></div>
      },
    },
    splitOps: {
      code: `const { prefix, suffix } = splitOps(ops)   // prefix: runs on the CPU, suffix: colour ops, one LUT on the GPU`,
      run: () => {
        const { prefix, suffix } = splitOps([exposure(0.4), cropOp({ x: 0, y: 0, w: 0.5, h: 0.5 }), saturation(20)])
        return <Row><Out label="Önek" value={prefix.map((o) => o.type).join(", ")} /><Out label="Sonek" value={suffix.map((o) => o.type).join(", ")} /></Row>
      },
    },
    summarizeHistogram: {
      code: `const { shadows, midtones, highlights, clipHigh } = summarizeHistogram(histogramOf(raster))`,
      play: { options: [{ key: "ev", label: "Pozlama", default: 0, min: -2, max: 2, step: 0.25, unit: "EV" }] },
      run: (p: { values: { ev: number } }) => <Row>{() => {
        const s = summarizeHistogram(histogramOf(render(photo("landscape", 240), [exposure(p.values.ev)])))
        return <><Out label="Gölge" value={pct(s.shadows)} /><Out label="Orta" value={pct(s.midtones)} /><Out label="Parlak" value={pct(s.highlights)} /><Out label="Kırpılan" value={pct(s.clipHigh)} /></>
      }}</Row>,
    },
    swatch: {
      code: `const r = swatch(64)   // hues across, light to dark down: what a look does when there is no photo`,
      run: () => <Shot r={swatch(96)} label="swatch(96)" />,
    },
    thumbOf: {
      code: `const small = thumbOf(raster, 96)   // a centred square cut`,
      run: () => <Shot r={thumbOf(photo("portrait", 360), 96)} label="thumbOf(r, 96)" />,
    },
  },
})
