// Showcase stage for Billboard: the browse hero for a made-up title (the site's waves clip as its muted trailer).
// The trailer starts once the hero is in view, the synopsis fades while it plays and the cover returns at its end.
import { Billboard, type BillboardTitle } from "march/components/video/billboard"
import { signal } from "march"
import { TITLES } from "../data.ts"

export const code = `<Billboard title={{ ...title, trailer: "/trailer.webm" }} onPlay={(t) => play(t.id)} onInfo={(t, el) => openDetail(t, el)} />`

export const HERO: BillboardTitle = { ...TITLES[1]!, trailer: "/media/hadi-waves.webm" }

export interface BillboardValues { autoplay: boolean; synopsis: boolean; rating: boolean; mute: boolean; play: boolean; info: boolean; lines: number; motion: string }

export default function BillboardDemo(props: { values: BillboardValues }) {
  const said = signal("")
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <Billboard title={HERO} height="26rem" autoplay={v.autoplay} delay={800} synopsis={v.synopsis} rating={v.rating} mute={v.mute} play={v.play} info={v.info} lines={v.lines}
        motion={v.motion === "none" ? false : (v.motion as "full")} onPlay={(t: BillboardTitle) => said.set(`Oynat: ${t.title}`)} onInfo={(t: BillboardTitle) => said.set(`Bilgi: ${t.title}`)} />
    }}
    <span>{said}</span>
  </div>
}
