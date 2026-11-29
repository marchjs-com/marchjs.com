// Scenario: a live leaderboard (see ../core.ts for how scenarios are measured).
import { rng } from "../../core.ts"
import type { Scenario } from "../core.ts"

/** One player; `i` is its index in the data (id = i + 1). Scores start apart and grow during the run. */
export interface Player { i: number; id: number; name: string; team: string; score: number }
/** A step: the players that scored this frame, as [index, points] pairs. */
export type Scored = [number, number][]
export const TEAMS = ["Kartal", "Aslan", "Kurt", "Şahin", "Tilki", "Ayı", "Yunus", "Kaplan"]
const SYL = ["ka", "mo", "re", "si", "ta", "lu", "ne", "do", "pa", "vi", "ze", "ro", "be", "gu", "hi", "fe"]
/** default size and the large size */
export const COUNT = 1_000, LARGE = 5_000
/** Row class of a player who scored in the last step. */
export const UP = "up"
/** The order: highest score first, ties by id. */
export const byScore = (score: (i: number) => number) => (a: number, b: number): number => score(b) - score(a) || a - b

export const rank: Scenario<Player[], Scored> = {
  id: "rank", label: "Canlı sıralama", steps: 100, warm: 10,
  desc: "1.000 oyunculu canlı sıralama tablosu (oyun, satış ya da yarışma panosu gibi). Her karede 20 oyuncu puan kazanır; tablo puana göre yeniden sıralanır, puanı değişen satırlar yeni yerlerine taşınır ve bu karede puan alanlar vurgulanır (bir önceki karenin vurgusu kalkar). Ölçülen: kare süresi (işlem + boyama) ve 16,7 ms'yi aşan kare sayısı. Satırlar oyuncuya göre anahtarlıdır: iyi bir liste yalnız yer değiştiren satırları taşır, puan ve vurgu yalnız değişen satırlarda yazılır.",
  large: { label: "5.000 oyuncu", note: "5.000 satırda tarayıcının stil ve yerleşim işi büyür; kitaplıklar arası fark küçülür." },
  data(seed, large) {
    const r = rng(seed), w = () => SYL[Math.floor(r() * SYL.length)]!
    return Array.from({ length: large ? LARGE : COUNT }, (_, i) => ({ i, id: i + 1, name: `${w()}${w()}${w()} ${w()}${w()}`, team: TEAMS[Math.floor(r() * TEAMS.length)]!, score: Math.floor(r() * 5000) }))
  },
  plan(data, seed, count) {
    const r = rng(seed + 1)
    return Array.from({ length: count }, () => {
      const out: Scored = [], seen = new Set<number>()
      while (out.length < 20) { const i = Math.floor(r() * data.length); if (seen.has(i)) continue; seen.add(i); out.push([i, 1 + Math.floor(r() * 300)]) }
      return out
    })
  },
  check(host, data, applied) {
    const score = data.map((p) => p.score)
    for (const s of applied) for (const [i, pts] of s) score[i]! += pts
    const want = data.map((p) => p.i).sort(byScore((i) => score[i]!))
    const last = new Set(applied.at(-1)!.map(([i]) => i))
    const rows = host.querySelectorAll(".lb tr")
    if (rows.length !== data.length) return false
    for (let k = 0; k < rows.length; k++) {
      const tr = rows[k]!, i = want[k]!, td = tr.children
      if (td[0]!.textContent !== data[i]!.name || td[1]!.textContent !== data[i]!.team || td[2]!.textContent !== String(score[i])) return false
      if ((tr.className === UP) !== last.has(i) || (tr.className !== UP && tr.className !== "")) return false
    }
    return true
  },
}

export default rank
