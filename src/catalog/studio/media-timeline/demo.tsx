// Showcase stage for MediaTimeline: a small march/studio project made in code from the site's own media (video.webm
// cut into its three scenes, a title, melody.wav with its decoded peaks, markers and a chapter). Play moves the
// playhead through a transport; every edit (drag, trim, blade, keys) goes through studio.do and can be undone. Every
// option goes to MediaTimeline; a changed option builds a fresh project.
import { MediaTimeline, type TimelineTool } from "march/components/studio/media-timeline";
import { Button } from "march/components/actions/button";
import { Badge } from "march/components/data/badge";
import { play, pause } from "march/icons";
import { appUrl } from "march/base";
import { signal, onCleanup } from "march";
import { studio, transport, emptyProject, addTrack, addClip, addMarker, timecode, type Clip, type FadeCurve } from "march/studio/core";
import { decodePeaks } from "march/components/media/waveform";

export const code = `const s = studio(project), tp = transport({ duration: () => s.duration() })
<MediaTimeline studio={s} transport={tp} bind:zoom={$zoom} bind:tool={$tool} onEdit={(op) => channel.send(op)} />
<MediaTimeline studio={s} toolbar={false} markers={false} trackHeight={72} keymap={{ split: "mod+k" }} />`

export interface MediaTimelineValues {
  project: string; tool: string; zoom: number; snap: boolean; trackHeight: number; follow: boolean; fadeCurve: string; ruler: boolean; headers: boolean;
  markers: boolean; toolbar: boolean; playhead: boolean; thumbnails: boolean; badges: boolean; motion: boolean
}

// melody.wav's peaks, decoded once without sound (an offline context); the stage redraws when they arrive
const peaks = signal<number[] | null>(null)
let asked = false
const askPeaks = (): void => {
  if (asked) return
  asked = true
  decodePeaks(appUrl("media/melody.wav"), 420).then((d) => peaks.set(Array.from(d.peaks)), () => peaks.set([]))
}

// "film": a title, the video cut into its three scenes and the music; "music": the song alone, cut on the beat
export function demoProject(kind: string, pk: readonly number[] | null) {
  const video = appUrl("media/video.webm")
  let p = emptyProject({ name: "Gün boyu", fps: 30, width: 1280, height: 720, bpm: 120 })
  if (kind === "music") {
    p = addTrack(p, { id: "a", kind: "audio", name: "Melodi" })
    p = addTrack(p, { id: "b", kind: "audio", name: "Davul" })
    p = addClip(p, { track: "a", start: 0, in: 0, out: 8, sourceDuration: 21, src: appUrl("media/melody.wav"), name: "Giriş", ext: pk && pk.length ? { peaks: pk } : undefined })
    p = addClip(p, { track: "a", start: 8, in: 12, out: 21, sourceDuration: 21, src: appUrl("media/melody.wav"), name: "Nakarat", ext: pk && pk.length ? { peaks: pk } : undefined })
    p = addClip(p, { track: "b", start: 4, in: 0, out: 12, sourceDuration: 12, src: appUrl("media/beat.wav"), name: "Ritim", fadeIn: { length: 1 } })
    p = addMarker(p, { time: 8, label: "Nakarat" })
    return p
  }
  p = addTrack(p, { id: "t", kind: "text", name: "Yazılar" })
  p = addTrack(p, { id: "v", kind: "video", name: "Video" })
  p = addTrack(p, { id: "a", kind: "audio", name: "Müzik" })
  const scenes = ["Gün doğumu", "Öğle", "Gece"]
  scenes.forEach((name, i) => { p = addClip(p, { track: "v", start: i * 4, in: i * 4, out: i * 4 + 4, sourceDuration: 12, src: video, name }) })
  p = addClip(p, { track: "t", start: 0.5, in: 0, out: 3, text: "Bir gün, üç sahne", style: { anchor: "bottom" } })
  p = addClip(p, { track: "a", start: 0, in: 0, out: 12, sourceDuration: 21, src: appUrl("media/melody.wav"), name: "Melodi", fadeOut: { length: 2 }, ext: pk && pk.length ? { peaks: pk } : undefined })
  p = addMarker(p, { time: 0, duration: 4, kind: "chapter", label: "Sabah" })
  p = addMarker(p, { time: 6, label: "Vuruş" })
  return p
}

const PICS = ["cover-1.jpg", "cover-2.jpg", "cover-3.jpg", "cover-4.jpg"].map((f) => appUrl(`media/${f}`))

function Stage(props: { v: MediaTimelineValues; peaks: readonly number[] | null }) {
  const v = props.v
  const s = studio(demoProject(v.project, props.peaks))
  const tp = transport({ duration: () => s.duration() })
  onCleanup(() => { tp.dispose() })
  const tool = v.tool as TimelineTool
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 3 }}>
      <Button variant="primary" icon={() => (tp.playing() ? pause : play)} on:click={() => tp.toggle()}>{() => (tp.playing() ? "Durdur" : "Oynat")}</Button>
      <span class="m-muted">{() => `${timecode(tp.time(), 30)} · ${s.project().clips.length} klip`}</span>
    </div>
    <MediaTimeline studio={s} transport={tp} tool={tool} zoom={v.zoom} snap={v.snap} trackHeight={v.trackHeight} follow={v.follow}
      fadeCurve={v.fadeCurve as FadeCurve} ruler={v.ruler} headers={v.headers} markers={v.markers} toolbar={v.toolbar} playhead={v.playhead}
      motion={v.motion} thumbnails={v.thumbnails ? (c: Clip) => PICS.slice(0, Math.max(1, Math.round(c.out - c.in) - 1)) : undefined}
      clipBadges={v.badges ? (c: Clip) => (c.src?.endsWith(".webm") ? <Badge size="xs" tone="info">HD</Badge> : null) : undefined} />
  </div>
}

export default function MediaTimelineDemo(props: { values: MediaTimelineValues }) {
  askPeaks()
  return <div class="sc-col">{() => { const v = { ...props.values }; const pk = peaks(); return <Stage v={v} peaks={pk} /> }}</div>
}
