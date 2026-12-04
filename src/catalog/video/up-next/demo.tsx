// Showcase stage for UpNext: the next-episode card over a still of the clip, open from the start (press "Yeniden" to
// count down again). Hover or focus holds the countdown; Esc cancels. Every option reaches a prop.
import { UpNext } from "march/components/video/up-next"
import { Button } from "march/components/actions/button"
import { signal } from "march"

export const code = `<UpNext open={() => player.time() > 1290} item={{ title: "Mektup", subtitle: "S1 · B2", image: "/e2.jpg", duration: 2490 }}
  seconds={10} onPlay={(it) => queue.next()} onCancel={() => $dismissed = true} />`

const ITEM = { title: "Mektup", subtitle: "S1 · B2", image: "/media/dusk.jpg", description: "Kumsala vuran bir şişede, yirmi yıl önce yazılmış bir mektup.", duration: 2490 }

export interface UpNextValues { seconds: number; autoplay: boolean; image: boolean; description: boolean; ring: boolean; cancelButton: boolean; motion: string }

export default function UpNextDemo(props: { values: UpNextValues }) {
  const open = signal(true), said = signal("Geri sayım sürüyor")
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: "1rem", overflow: "hidden", background: "center / cover url(/media/cover-2.jpg)" }}>
      {() => {
        const v = props.values
        return <UpNext item={ITEM} open={open} seconds={v.seconds} autoplay={v.autoplay} image={v.image} description={v.description} ring={v.ring} cancelButton={v.cancelButton}
          motion={v.motion === "none" ? false : (v.motion as "rise")} onPlay={() => { open.set(false); said.set("Sıradaki bölüm başladı") }} onCancel={() => { open.set(false); said.set("Vazgeçildi") }} />
      }}
    </div>
    <div class="sc-row">
      <Button size="sm" on:click={() => { open.set(false); queueMicrotask(() => open.set(true)); said.set("Geri sayım sürüyor") }}>Yeniden</Button>
      <span>{said}</span>
    </div>
  </div>
}
