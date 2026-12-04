// Showcase stage for FlashReport: a 3-second test clip recorded from a hidden canvas, whose middle second flashes on
// purpose (or shows red flashes, stripes, or nothing). It stays small, paused and behind the warning card: the strip
// fills while the check sweeps through it, the card explains the risk and offers the safe version.
import { FlashReport } from "march/components/library/flash-report"
import { clip, type ClipKind } from "./samples.ts"

export const code = `<FlashReport src={clipBlob} />                         // checks, then gates a risky clip
<FlashReport media={videoElement} pauseOnDanger />        // a player already on the page
<FlashReport frames={canvasFrames} fps={60} card={false} />  // a canvas animation, report only`

type V = { kind: string; warnBeforePlay: boolean; pauseOnDanger: boolean; live: boolean; timeline: boolean; hints: boolean; card: boolean; auto: boolean; fps: number; size: number; motion: boolean }

async function Stage(p: { v: V }) {
  const v = p.v
  const blob = await clip(v.kind as ClipKind)
  if (!blob) return <p class="sc-note">Bu tarayıcı tuvalden video kaydedemiyor.</p>
  // small on purpose: the clip never fills the screen
  return <div style={{ "max-inline-size": "18rem", "inline-size": "100%" }}>
    <FlashReport src={blob} warnBeforePlay={v.warnBeforePlay} pauseOnDanger={v.pauseOnDanger} live={v.live} timeline={v.timeline}
      hints={v.hints} card={v.card} auto={v.auto} fps={v.fps} size={v.size} motion={v.motion} />
  </div>
}

export default function FlashReportDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => { const { kind, warnBeforePlay, pauseOnDanger, live, timeline, hints, card, auto, fps, size, motion } = props.values; return <Stage v={{ kind, warnBeforePlay, pauseOnDanger, live, timeline, hints, card, auto, fps, size, motion }} /> }}
  </div>
}
