// Showcase stage for TitleDetail: press a card and the detail dialog grows out of it (and shrinks back on close), with
// the trailer header, episodes of the made-up series, more like this, cast and about. Every option reaches a prop.
import { TitleDetail, type TitleDetailItem, type TitleDetailSection } from "march/components/video/title-detail"
import { TitleCard } from "march/components/video/title-card"
import { Button } from "march/components/actions/button"
import { signal } from "march"
import { TITLES, SEASONS, WATCHED } from "../data.ts"

export const code = `<TitleDetail open={$open} onClose={() => ($open = false)} title={title} from={cardEl} seasons={seasons} similar={more} />`

export const DETAIL: TitleDetailItem = { ...TITLES[0]!, trailer: "/media/video.webm", creators: ["Deniz Kaya"], moods: ["Gizemli", "Duygusal"],
  cast: [{ name: "Ada Yıldız", role: "Bekçi", image: "/media/cover-1.jpg" }, { name: "Bora Aksoy", role: "Kızı", image: "/media/cover-2.jpg" }, { name: "Cem Uçar", role: "Postacı", image: "/media/cover-3.jpg" }, { name: "Duru Er", role: "Muhtar", image: "/media/cover-4.jpg" }] }

export interface TitleDetailValues { episodes: boolean; similar: boolean; cast: boolean; about: boolean; trailer: boolean; side: boolean; motion: string }

export default function TitleDetailDemo(props: { values: TitleDetailValues }) {
  const open = signal(false)
  let card: HTMLElement | null = null
  return <div class="sc-col" style={{ maxWidth: "20rem" }}>
    <div ref={(el: HTMLElement) => { card = el }}>
      <TitleCard title={TITLES[0]!} expand={false} onInfo={() => open.set(true)} onPlay={() => open.set(true)} />
    </div>
    <Button size="sm" on:click={() => open.set(true)}>Ayrıntıyı aç</Button>
    {() => {
      const v = props.values
      const sections = [v.episodes && "episodes", v.similar && "similar", v.cast && "cast", v.about && "about"].filter(Boolean) as TitleDetailSection[]
      return <TitleDetail open={open} onClose={() => open.set(false)} title={DETAIL} from={() => card} seasons={SEASONS} progress={(e) => WATCHED[String(e.id)] ?? 0}
        similar={TITLES.slice(1)} sections={sections} trailer={v.trailer} side={v.side} motion={v.motion === "none" ? false : (v.motion as "morph")} />
    }}
  </div>
}
