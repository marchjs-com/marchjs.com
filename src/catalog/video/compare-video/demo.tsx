// Showcase stage for CompareVideo: the site's clip before and after a colour grade (the "after" is the same file with a
// CSS filter through the class, a stand-in for a graded export). Drag the divider, or switch to side by side / A/B.
import { CompareVideo, type CompareMode } from "march/components/video/compare-video"
import { CLIP } from "../data.ts"

export const code = `<CompareVideo before={{ src: "/raw.webm", label: "Ham" }} after={{ src: "/graded.webm", label: "Renkli" }} bind:mode={$mode} />`

export interface CompareVideoValues { mode: string; orientation: string; controls: boolean; modeSwitch: boolean; badges: boolean; sync: boolean; motion: boolean }

export default function CompareVideoDemo(props: { values: CompareVideoValues }) {
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    <style>{".sc-graded .m-cv-pane:last-child video { filter: saturate(1.6) contrast(1.15) hue-rotate(-12deg); }"}</style>
    {() => {
      const v = props.values
      return <CompareVideo class="sc-graded" before={{ src: CLIP, label: "Ham" }} after={{ src: CLIP, label: "Renkli" }} mode={v.mode as CompareMode} orientation={v.orientation as "horizontal"}
        controls={v.controls} modeSwitch={v.modeSwitch} badges={v.badges} sync={v.sync} loop motion={v.motion ? undefined : false} />
    }}
  </div>
}
