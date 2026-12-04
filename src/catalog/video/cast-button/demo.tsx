// Showcase stage for CastButton: in a VideoPlayer bar it appears only where the browser can send the video to another
// screen (Chrome / Edge Remote Playback, Safari AirPlay); with "hideWhenUnavailable" off it always shows. The state
// line follows onState.
import { VideoPlayer, type VideoHandle } from "march/components/player/video-player"
import { CastButton } from "march/components/video/cast-button"
import { signal } from "march"
import { CLIP } from "../data.ts"

export const code = `<CastButton player={player} />
<VideoPlayer src={src} controlsEnd={(p) => <CastButton player={p} />} />`

export interface CastButtonValues { hideWhenUnavailable: boolean; label: string }

export default function CastButtonDemo(props: { values: CastButtonValues }) {
  const state = signal("bağlı değil")
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoPlayer src={CLIP} title="Bir gün" muted controls={["play", "seek", "time", "fullscreen"]}
        controlsEnd={(p: VideoHandle) => <CastButton player={p} hideWhenUnavailable={v.hideWhenUnavailable} label={v.label || undefined}
          onState={(s: string) => state.set(s === "connected" ? "bağlı" : s === "connecting" ? "bağlanıyor" : "bağlı değil")} />} />
    }}
    <span>{() => `Yansıtma: ${state()}`}</span>
  </div>
}
