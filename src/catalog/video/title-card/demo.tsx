// Showcase stage for TitleCard: three cards of the made-up catalogue (src/catalog/video/data.ts). Hover one (or Tab
// to it): it grows inward, plays its silent preview and shows the actions. Every option reaches a prop.
import { TitleCard, type TitleCardVariant } from "march/components/video/title-card"
import { signal } from "march"
import { TITLES } from "../data.ts"

export const code = `<TitleCard title={title} onPlay={(t) => play(t.id)} onAdd={(on, t) => toggleList(t.id, on)} onInfo={(t, el) => openDetail(t, el)} />
<TitleCard title={title} variant="top10" rank={1} />`

export interface TitleCardValues { variant: string; expand: boolean; preview: boolean; caption: boolean; progress: boolean; locked: boolean; motion: string }

export default function TitleCardDemo(props: { values: TitleCardValues }) {
  const said = signal("Bir kartın üstüne gelin")
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${v.variant === "poster" ? "9rem" : "14rem"}, 1fr))`, gap: "1rem", padding: "2.5rem 1rem" }}>
        {TITLES.slice(0, 3).map((t, i) => <TitleCard title={t} variant={v.variant as TitleCardVariant} rank={v.variant === "top10" ? i + 1 : undefined} expand={v.expand} preview={v.preview}
          caption={v.caption} progress={v.progress} locked={v.locked && i === 2} motion={v.motion === "none" ? false : (v.motion as "grow")}
          onPlay={(x) => said.set(`Oynat: ${x.title}`)} onAdd={(on, x) => said.set(`${x.title} ${on ? "listeye eklendi" : "listeden çıkarıldı"}`)} onInfo={(x) => said.set(`Bilgi: ${x.title}`)} />)}
      </div>
    }}
    <span>{said}</span>
  </div>
}
