// Showcase stage for LyricCard: the site's own song ("Birlikte söyle", media/melody.lrc, written for these pages).
// The card takes every option; its colors come from the chosen cover (coverPalette). "Görüntü olarak" draws the same
// card on a canvas (toImage) and shows the PNG beside it.
import { LyricCard, type LyricCardHandle } from "march/components/social/lyric-card"
import { Button } from "march/components/actions/button"
import { Picture } from "march/components/media/picture"
import { parseCaptions } from "march/captions"
import type { CueTrack } from "march/captions"

export const code = `<LyricCard lines={"Sabah ışığı pencerede\\nkahvem soğudu, sen yoksun"} title="Birlikte söyle" artist="March" cover="/media/cover-1.jpg" />
<LyricCard track={track} from={12} to={16} layout="story" align="center" brand="marchjs.com" />
const blob = await card.toImage({ scale: 0.5 })`

const TEXT: Record<string, string> = {
  verse: "Sabah ışığı pencerede\nkahvem soğudu, sen yoksun",
  reply: "Buradayım, kapıyı aç\nrüzgâr getirdi adımı",
  folk: "Üsküdar'a gider iken aldı da bir yağmur\nKâtibimin setresi uzun, eteği çamur",
}

type V = { source: string; layout: string; align: string; cover: string; grain: boolean; gradient: boolean; quote: string; brand: string; title: string; artist: string; download: boolean; share: boolean; motion: boolean }

export default function LyricCardDemo(props: { values: V }) {
  let $track: CueTrack | null = null
  let $png = ""
  let card: LyricCardHandle | null = null
  void fetch("/media/melody.lrc").then((r) => r.text()).then((t) => parseCaptions(t, { format: "lrc" })).then((t) => { $track = t })
  const image = async () => { if (!card) return; const b = await card.toImage({ scale: 0.4 }); if ($png) URL.revokeObjectURL($png); $png = URL.createObjectURL(b) }
  return <div class="sc-row" sx={{ flex: ["row", "wrap"], gap: 4 }}>
    {() => {
      const v = props.values
      const fromTrack = v.source === "track"
      return <LyricCard lines={fromTrack ? undefined : TEXT[v.source]} track={fromTrack ? $track ?? undefined : undefined} from={12} to={16}
        layout={v.layout as "square"} align={v.align as "start"} cover={v.cover ? `/media/${v.cover}.jpg` : undefined} grain={v.grain} gradient={v.gradient}
        quote={v.quote === "on" ? true : v.quote === "off" ? false : v.quote} brand={v.brand || undefined} title={v.title} artist={v.artist}
        download={v.download} share={v.share} motion={v.motion} width={v.layout === "wide" ? "26rem" : v.layout === "story" ? "15rem" : "19rem"}
        onReady={(c: LyricCardHandle) => { card = c }} />
    }}
    <div class="sc-col" sx={{ gap: 2 }}>
      <Button size="sm" variant="ghost" on:click={image}>Görüntü olarak (toImage)</Button>
      {() => ($png ? <Picture src={$png} alt="Kartın PNG görüntüsü" width={160} /> : null)}
    </div>
  </div>
}
