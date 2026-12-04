// Showcase stage for Video360: a panorama on WebGL (a wide still of the site's media stands in for an equirectangular
// picture): drag to look, wheel or pinch to zoom, arrows and + / −, Home resets; it turns by itself until the first
// touch. Every option reaches a prop.
import { Video360 } from "march/components/video/video-360"

export const code = `<Video360 src="/tour-360.mp4" poster="/tour.jpg" autoRotate={6} />
<Video360 image="/pano.jpg" bind:yaw={$yaw} fov={80} controls={false} />`

export interface Video360Values { source: string; autoRotate: number; fov: number; controls: boolean; compass: boolean; keyboard: boolean; gyro: boolean; motion: boolean }

export default function Video360Demo(props: { values: Video360Values }) {
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ aspectRatio: "16 / 9", borderRadius: "1rem", overflow: "hidden" }}>
        <Video360 src={v.source === "video" ? "/media/hadi-waves.webm" : undefined} image={v.source === "image" ? "/media/dusk.jpg" : undefined} poster="/media/hadi-waves.jpg"
          autoRotate={v.autoRotate} fov={v.fov} controls={v.controls} compass={v.compass} keyboard={v.keyboard} gyro={v.gyro} muted loop motion={v.motion ? undefined : false} />
      </div>
    }}
  </div>
}
