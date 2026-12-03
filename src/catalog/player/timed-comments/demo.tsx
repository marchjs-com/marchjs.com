// Showcase stage for TimedComments: a stand-in player (march/av) with comments from the site's demo communities pinned
// along a two-minute track. Press play: the comment at the current time pops up. Hover or Tab to a pin to read it,
// press it to jump there, write your own at the current moment.
import { TimedComments, type TimedComment } from "march/components/player/timed-comments"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { mediaPlayer } from "march/av"
import { USERS } from "../../social/demo-data.ts"

export const code = `<TimedComments player={player} comments={$comments} me={{ name: "Siz" }}
  onAdd={(text, at) => ($comments = [...$comments, { time: at, text, name: "Siz" }])} />`

const PEAKS = Array.from({ length: 120 }, (_, i) => 0.2 + 0.7 * Math.abs(Math.sin(i * 0.29) * Math.cos(i * 0.07 + 1)))
const COVERS = ["/media/cover-1.jpg", "/media/cover-2.jpg", "/media/cover-3.jpg", "/media/cover-4.jpg"]
const START: TimedComment[] = [
  { time: 6, text: "Girişteki sessizlik çok iyi", name: USERS[0]!.name, avatar: COVERS[0] },
  { time: 21, text: "Bu ritim tam koşu temposu 🏃", name: USERS[1]!.name },
  { time: 23, text: "Aynen, adımlarım uydu", name: USERS[4]!.name, avatar: COVERS[2] },
  { time: 47, text: "Nakarat geliyor…", name: USERS[2]!.name, avatar: COVERS[1] },
  { time: 49, text: "🔥🔥", name: USERS[5]!.name },
  { time: 50, text: "Ses yükseldi!", name: USERS[3]!.name, avatar: COVERS[3] },
  { time: 78, text: "Buradaki geçiş bir harika", name: USERS[0]!.name, avatar: COVERS[0] },
  { time: 104, text: "Son kısmı tekrar dinliyorum", name: USERS[2]!.name, avatar: COVERS[1] },
]

type V = { size: string; cluster: number; popup: boolean; add: boolean; peaks: boolean; motion: boolean }

export default function TimedCommentsDemo(props: { values: V }) {
  const player = mediaPlayer({ src: "demo:yolculuk", title: "Bir günün yolculuğu", duration: 120, peaks: PEAKS }, { duration: 120, manager: false })
  let $comments: TimedComment[] = START
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 3 }}>
      <PlayButton player={player} size="sm" />
      <TimeDisplay player={player} size="sm" />
    </div>
    {() => {
      const v = props.values
      return <TimedComments player={player} comments={$comments} size={v.size as "md"} cluster={v.cluster} popup={v.popup} motion={v.motion}
        peaks={v.peaks ? PEAKS : []} me={{ name: "Siz" }} add={v.add}
        onAdd={(text: string, at: number) => { $comments = [...$comments, { id: `me-${Date.now()}`, time: at, text, name: "Siz", color: "brand-orange" }] }} />
    }}
  </div>
}
