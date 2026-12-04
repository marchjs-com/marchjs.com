// Showcase stage for QualityMenu: the gear in a VideoPlayer bar with three encodings of the site's clip (the same file
// three times, as a stand-in for 1080p / 720p / 480p). "Otomatik" follows the network (the Ağ option fakes it).
import { VideoPlayer, type VideoHandle } from "march/components/player/video-player"
import { QualityMenu, type QualitySource } from "march/components/video/quality-menu"
import { CLIP } from "../data.ts"

export const code = `<QualityMenu sources={[{ src: "/a-1080.webm", height: 1080 }, { src: "/a-720.webm", height: 720 }]} player={player} />`

export const SOURCES: QualitySource[] = [{ src: CLIP + "#1080", height: 1080, bitrate: 6 }, { src: CLIP + "#720", height: 720, bitrate: 3 }, { src: CLIP + "#480", height: 480, bitrate: 1.2 }]
const NETWORKS: Record<string, { downlink?: number; saveData?: boolean; effectiveType?: string }> = { fast: { downlink: 20 }, mid: { downlink: 4 }, slow: { downlink: 1 }, save: { saveData: true } }

export interface QualityMenuValues { auto: boolean; network: string; tags: boolean; inverse: boolean }

export default function QualityMenuDemo(props: { values: QualityMenuValues }) {
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoPlayer src={CLIP} title="Bir gün" muted controls={["play", "seek", "time", "fullscreen"]}
        controlsEnd={(p: VideoHandle) => <QualityMenu sources={SOURCES} player={p} auto={v.auto} network={() => NETWORKS[v.network] ?? null} tags={v.tags} inverse={v.inverse} />} />
    }}
  </div>
}
