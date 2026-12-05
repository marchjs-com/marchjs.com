// Showcase stage for IndexRail: a phone-sized contact list with the A–Z rail at its edge. Slide a finger (or the mouse)
// along the rail: the bubble shows the letter and the list jumps there. The options change the alphabet, the dimmed
// letters, "#", the bubble, folding into dots, haptics and motion.
import { IndexRail, indexLetter, alphabetOf } from "march/components/workspace/index-rail"

export const code = `<IndexRail available={letters} onPick={(l) => jump(l)} />`

type V = { alphabet: string; onlyAvailable: boolean; hash: boolean; bubble: boolean; compact: string; haptic: boolean; motion: boolean }

const NAMES = ["Ahmet Kaya", "Ayşe Demir", "Burak Şahin", "Can Yılmaz", "Çağla Er", "Deniz Ak", "Ece Tunç", "Emre Koç", "Fatma Öz", "Gökhan Uz",
  "Hande Su", "Irmak Gül", "İpek Ay", "Kemal Taş", "Leyla Bal", "Mert Çelik", "Nazlı Ok", "Oğuz Acar", "Özge Kılıç", "Pınar Dağ",
  "Rıza Türk", "Selin Ateş", "Şule Kurt", "Tolga Er", "Umut Sarı", "Ümit Yalın", "Volkan Bey", "Yasemin Gök", "Zeynep Ulu", "112 Acil"]

export default function IndexRailDemo(props: { values: V }) {
  let list: HTMLElement | undefined
  let $at = ""
  const jump = (l: string) => {
    $at = l
    const row = list?.querySelector(`[data-letter="${l}"]`) as HTMLElement | null
    if (row && list) list.scrollTop = row.offsetTop - list.offsetTop
  }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($at ? `Harf: ${$at}` : "Rayda parmağınızı kaydırın")}</span>
    {() => {
      const v = props.values
      const letters = [...alphabetOf(v.alphabet)]
      const first = (n: string) => indexLetter(n, letters, v.alphabet)
      const sorted = [...NAMES].sort((a, b) => a.localeCompare(b, v.alphabet))
      const seen = new Set<string>()
      return <div sx={{ flex: "row", gap: 1 }} style={{ maxWidth: "22rem", height: "26rem", border: "1px solid var(--m-border)", borderRadius: "16px", padding: "8px" }}>
        <div ref={(el: HTMLElement) => { list = el }} style={{ flex: "1", overflowY: "auto" }}>
          {sorted.map((n) => {
            const l = first(n)
            const head = !seen.has(l)
            seen.add(l)
            return <div data-letter={head ? l : undefined}>
              {head ? <div sx={{ px: 2, py: 1 }} style={{ fontWeight: "600", fontSize: "12px", color: "var(--m-text-muted)" }}>{l}</div> : null}
              <div sx={{ px: 2, py: 2 }}>{n}</div>
            </div>
          })}
        </div>
        <IndexRail letters={letters} available={v.onlyAvailable ? [...new Set(sorted.map(first))] : undefined} hash={v.hash}
          bubble={v.bubble} compact={v.compact === "auto" ? "auto" : v.compact === "on"} haptic={v.haptic} motion={v.motion}
          value={$at} onPick={jump} />
      </div>
    }}
  </div>
}
