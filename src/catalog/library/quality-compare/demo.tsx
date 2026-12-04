// Showcase stage for QualityCompare: a picture painted on a canvas against its JPEG / WebP copy, a canvas animation
// recorded at two bitrates, or a synthesized tune against a rough copy. "Kalite" re-encodes B, so the scores, the heat
// map and the "same quality, 40% smaller" banner follow it.
import { QualityCompare, type CompareView } from "march/components/library/quality-compare"
import { imagePair, videoPair, audioPair, type Pair } from "./samples.ts"

export const code = `<QualityCompare a={originalPng} b={compressedJpeg} />          // scores, views, size advice
<QualityCompare a="/clip.webm" b={reencoded} kind="video" samples={24} view="diff" />
<QualityCompare a={wav} b={opus} labels={{ a: "WAV", b: "Opus" }} />   // A / B listening, same loudness`

type V = {
  kind: string; quality: number; format: string; view: string; switcher: boolean; scores: boolean; meter: boolean; chart: boolean
  suggestion: boolean; heatFloor: number; flickerMs: number; levelMatch: boolean; samples: number; motion: boolean; nameA: string; nameB: string
}

const cache = new Map<string, Promise<Pair | null>>()
const pairFor = (v: V): Promise<Pair | null> => {
  const key = `${v.kind}:${v.quality}:${v.kind === "image" ? v.format : ""}`
  let p = cache.get(key)
  if (!p) {
    p = v.kind === "video" ? videoPair(Math.round(150_000 * Math.pow(20, (v.quality - 10) / 85)))
      : v.kind === "audio" ? audioPair(v.quality / 100)
      : imagePair(v.format as "jpeg" | "webp", v.quality / 100)
    cache.set(key, p)
  }
  return p
}

async function Stage(p: { v: V }) {
  const v = p.v
  const pair = await pairFor(v)
  if (!pair) return <p class="sc-note">Bu tarayıcı video kaydedemiyor; resim ya da sesi deneyin.</p>
  return <QualityCompare a={pair.a} b={pair.b} kind={v.kind as "image"} view={v.view as CompareView}
    views={v.switcher ? undefined : false} scores={v.scores} meter={v.meter} chart={v.chart} suggestion={v.suggestion}
    heatFloor={v.heatFloor} flickerMs={v.flickerMs} levelMatch={v.levelMatch} samples={v.samples} motion={v.motion}
    labels={{ a: v.nameA || undefined, b: v.nameB || undefined }} />
}

export default function QualityCompareDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => { const { kind, quality, format, view, switcher, scores, meter, chart, suggestion, heatFloor, flickerMs, levelMatch, samples, motion, nameA, nameB } = props.values; return <Stage v={{ kind, quality, format, view, switcher, scores, meter, chart, suggestion, heatFloor, flickerMs, levelMatch, samples, motion, nameA, nameB }} /> }}
  </div>
}
