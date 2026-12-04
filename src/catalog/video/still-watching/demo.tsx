// Showcase stage for StillWatching: the prompt over the clip in a VideoPlayer; it pauses the player when it shows.
// "Sor" asks again. Every option reaches a prop.
import { VideoPlayer, type VideoHandle } from "march/components/player/video-player"
import { StillWatching } from "march/components/video/still-watching"
import { Button } from "march/components/actions/button"
import { signal } from "march"
import { CLIP } from "../data.ts"

export const code = `<StillWatching player={player} open={() => $autoplayed >= 3} title="Kuzey Işığı" image="/still.jpg"
  onContinue={() => ($autoplayed = 0)} onExit={() => history.back()} />`

export interface StillWatchingValues { title: boolean; image: boolean; question: string; motion: string }

export default function StillWatchingDemo(props: { values: StillWatchingValues }) {
  const open = signal(true), said = signal("")
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoPlayer src={CLIP} title="Bir gün" muted loop overlay={(p: VideoHandle) => <StillWatching player={p} open={open} title={v.title ? "Kuzey Işığı" : undefined}
        image={v.image ? "/media/cover-2.jpg" : undefined} labels={v.question ? { question: () => v.question } : undefined} motion={v.motion === "none" ? false : (v.motion as "fade")}
        onContinue={() => { open.set(false); said.set("Devam ediliyor") }} onExit={() => { open.set(false); said.set("Çıkıldı") }} />} />
    }}
    <div class="sc-row"><Button size="sm" on:click={() => open.set(true)}>Sor</Button><span>{said}</span></div>
  </div>
}
