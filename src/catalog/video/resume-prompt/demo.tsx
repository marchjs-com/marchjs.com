// Showcase stage for ResumePrompt: "Resume from" over the poster before playback; the choice seeks the player and
// plays. "Sor" brings it back. Every option reaches a prop.
import { VideoPlayer, type VideoHandle } from "march/components/player/video-player"
import { ResumePrompt } from "march/components/video/resume-prompt"
import { Button } from "march/components/actions/button"
import { signal } from "march"
import { CLIP } from "../data.ts"

export const code = `<ResumePrompt open={$ask} position={754} duration={2580} title="Kuzey Işığı · S1 B2" image="/poster.jpg"
  onResume={(s) => { player.seek(s); player.play() }} onRestart={() => player.play()} />`

export interface ResumePromptValues { position: number; title: boolean; image: boolean; progress: boolean; motion: string }

export default function ResumePromptDemo(props: { values: ResumePromptValues }) {
  const open = signal(true)
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoPlayer src={CLIP} title="Bir gün" muted overlay={(p: VideoHandle) => <ResumePrompt open={open} position={v.position} duration={12}
        title={v.title ? "Kuzey Işığı · S1 B2" : undefined} image={v.image ? "/media/dusk.jpg" : undefined} progress={v.progress} motion={v.motion === "none" ? false : (v.motion as "rise")}
        onResume={(s: number) => { open.set(false); p.seek(s); void p.play() }} onRestart={() => { open.set(false); p.seek(0); void p.play() }} />} />
    }}
    <div class="sc-row"><Button size="sm" on:click={() => open.set(true)}>Sor</Button></div>
  </div>
}
