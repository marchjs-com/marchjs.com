// Showcase stage for Pomodoro: the HADİ team's focus room in İzmir. The timer takes every option; "hızlı" runs minutes
// as seconds so the morph between phases and the breathing of a break show at once. Beside it a small log of what the
// hooks said (onPhase, onAlert: the bell is only drawn, March plays no sound), and the day's focus total keeps growing.
import { Pomodoro, type PomodoroPhase } from "march/components/time/pomodoro";
import { Badge } from "march/components/data/badge";
import type { ColorToken } from "march/theme";

export const code = `let $task = "Etkinlik akışı tasarımı"
let $today = 0
<Pomodoro bind:task={$task} bind:focusToday={$today} autoStartBreaks onAlert={(p) => zil.çal()} />`

type V = {
  focus: number; shortBreak: number; longBreak: number; longEvery: number; autoStartBreaks: boolean; autoStartFocus: boolean;
  ring: string; size: number; thickness: number; colors: string; taskField: boolean; showToday: boolean; keys: string; motion: string; speed: string;
}
const PALETTES: Record<string, Partial<Record<PomodoroPhase, ColorToken>> | undefined> = {
  hadi: undefined,
  calm: { focus: "brand-purple", shortBreak: "brand-green", longBreak: "brand-gold" },
  pink: { focus: "brand-pink", shortBreak: "brand-blue", longBreak: "brand-purple" },
}
const NAMES: Record<PomodoroPhase, string> = { focus: "Odak", shortBreak: "Kısa mola", longBreak: "Uzun mola" }

export default function PomodoroDemo(props: { values: V }) {
  let $task = "Kordon'daki konser için etkinlik akışı"
  let $today = 47 * 60000
  let $log: string[] = []
  let $bell = 0
  const note = (s: string) => { $log = [`${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} · ${s}`, ...$log].slice(0, 5) }
  return <div class="sc-row" sx={{ gap: 4 }}>
    {() => {
      const v = props.values
      const k = v.speed === "fast" ? 1 / 60 : 1
      return <Pomodoro
        focus={v.focus * k} shortBreak={v.shortBreak * k} longBreak={v.longBreak * k} longEvery={v.longEvery}
        autoStartBreaks={v.autoStartBreaks} autoStartFocus={v.autoStartFocus}
        ring={v.ring as "remaining"} size={v.size} thickness={v.thickness} colors={PALETTES[v.colors]}
        taskField={v.taskField} showToday={v.showToday} keys={v.keys === "global" ? "global" : v.keys !== "off"}
        motion={v.motion === "off" ? false : v.motion === "morph" ? { breathe: false, digits: false } : undefined}
        bind:task={$task} bind:focusToday={$today}
        onPhase={(p, i) => note(`${NAMES[p]} başladı${i.skipped ? " (atlandı)" : ""}`)}
        onAlert={(p) => { $bell = $bell + 1; note(`🔔 ${NAMES[p]} bitti`) }}
        labels={{ taskPlaceholder: "Bugün neye odaklanıyorsun?" }} />
    }}
    <div class="sc-col" sx={{ gap: 2 }}>
      <strong>HADİ odak odası · İzmir</strong>
      <span>Zil: <Badge tone={$bell ? "warn" : "neutral"}>{$bell ? `${$bell} kez çaldı` : "sessiz"}</Badge></span>
      {() => ($log.length ? $log.map((l) => <span sx={{ color: "muted", text: "sm" }}>{l}</span>) : <span sx={{ color: "muted", text: "sm" }}>Başlat'a bas ya da S ile atla.</span>)}
    </div>
  </div>
}
