// Showcase stage for TrackPanel: the audio and subtitles panel beside a caption line drawn in the viewer's caption look
// (march/captions: the same saved look VideoPlayer and CaptionOverlay use). Every option reaches a prop.
import { TrackPanel, type AudioTrack, type SubtitleTrack } from "march/components/video/track-panel"

export const code = `<TrackPanel audio={item.audio} subtitles={item.subtitles} onAudio={(id) => p.setAudioTrack(id)} onSubtitle={(id) => p.setTextTrack(id)} />`

export const AUDIO: AudioTrack[] = [
  { id: "tr", label: "Türkçe", lang: "tr", original: true },
  { id: "tr-ad", label: "Türkçe", lang: "tr", kind: "description" },
  { id: "en", label: "English", lang: "en" },
  { id: "tr-c", label: "Yönetmen yorumu", lang: "tr", kind: "commentary" },
]
export const SUBS: SubtitleTrack[] = [
  { id: "tr", label: "Türkçe", lang: "tr" }, { id: "tr-cc", label: "Türkçe", lang: "tr", sdh: true }, { id: "en", label: "English", lang: "en" }, { id: "en-f", label: "English", lang: "en", forced: true },
]

export interface TrackPanelValues { audio: boolean; subtitles: boolean; style: boolean; preview: boolean; inverse: boolean; motion: boolean }

export default function TrackPanelDemo(props: { values: TrackPanelValues }) {
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ padding: "1rem", borderRadius: "1rem", background: v.inverse ? "var(--m-scrim)" : "transparent" }}>
        <TrackPanel audio={AUDIO} subtitles={SUBS} sections={{ audio: v.audio, subtitles: v.subtitles, style: v.style }} preview={v.preview} inverse={v.inverse}
          remember="site-track-panel" motion={v.motion ? undefined : false} />
      </div>
    }}
  </div>
}
