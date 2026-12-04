// Showcase stage for TimeTracker: a week of the HADİ team (Kordon konseri, Ankara buluşması, the app's release) as plain
// JSON. Start / stop, edit a time, add or delete (Undo in the toast): the week bars grow and the JSON count below follows.
import { TimeTracker, type TimeEntry, type TimeProject } from "march/components/time/time-tracker";

export const code = `let $kayıtlar: TimeEntry[] = yükle("zaman", [])
<TimeTracker bind:entries={$kayıtlar} onChange={(l) => kaydet("zaman", l)}
  projects={[{ id: "konser", name: "Kordon konseri", color: "brand-orange" }, { id: "ankara", name: "Ankara buluşması", color: "brand-blue" }]} />`

const HADI: TimeProject[] = [
  { id: "konser", name: "Kordon konseri", color: "brand-orange" },
  { id: "ankara", name: "Ankara buluşması", color: "brand-blue" },
  { id: "surum", name: "Uygulama sürümü", color: "brand-purple" },
]
const MANY: TimeProject[] = [...HADI, ...["Kadıköy pazarı", "Moda sahnesi", "Alsancak turu", "Bornova atölyesi", "Kızılay söyleşisi", "Beşiktaş maçı", "Karşıyaka koşusu", "Çankaya sergisi", "Üsküdar fotoğraf yürüyüşü"]
  .map((name, i) => ({ id: `p${i}`, name }))]

const H = 3600000, M = 60000
/** The week's entries, relative to now: today, yesterday and three days back. */
function seed(): TimeEntry[] {
  const day = (back: number, h: number, m: number) => { const d = new Date(); d.setDate(d.getDate() - back); d.setHours(h, m, 0, 0); return d.getTime() }
  const e = (id: string, description: string, project: string | null, back: number, h: number, m: number, mins: number): TimeEntry =>
    ({ id, description, project, start: day(back, h, m), end: day(back, h, m) + mins * M })
  const list = [
    e("1", "Sahne ışık planı", "konser", 0, 9, 10, 95), e("2", "Bilet sayfası metinleri", "surum", 0, 11, 0, 50),
    e("3", "Mekân sahibiyle görüşme", "ankara", 1, 10, 30, 70), e("4", "Hata ayıklama: bildirimler", "surum", 1, 14, 0, 160),
    e("5", "Gönüllü listesi", "konser", 2, 13, 15, 45), e("6", "Kahve molası notları", null, 3, 16, 0, 25),
  ]
  return list.filter((x) => x.end! <= Date.now() + H)
}

type V = { projects: string; week: boolean; manual: boolean; manualMinutes: number; undo: boolean; firstDay: string; motion: string }

export default function TimeTrackerDemo(props: { values: V }) {
  let $entries: TimeEntry[] = seed()
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => {
      const v = props.values
      return <TimeTracker bind:entries={$entries}
        projects={v.projects === "hadi" ? HADI : v.projects === "many" ? MANY : undefined}
        project={v.projects === "none" ? null : "konser"}
        week={v.week} firstDay={v.firstDay === "locale" ? undefined : Number(v.firstDay)}
        manual={v.manual} manualMinutes={v.manualMinutes} undo={v.undo}
        motion={v.motion === "off" ? false : v.motion === "bars" ? { enter: false } : undefined}
        labels={{ placeholder: "Ne üzerinde çalışıyorsun? (Enter ile başlar)" }} />
    }}
    <span sx={{ color: "muted", text: "sm" }}>{() => `Uygulamanın saklayacağı JSON: ${$entries.length} kayıt, ${JSON.stringify($entries).length} bayt`}</span>
  </div>
}
