// Showcase stage for FreeSlotFinder: the HADİ İzmir organizers look for an hour to plan the next meetup. Pick a chip:
// the band lays over every row (and glides to the next pick); "Mert'e toplantı eklendi" fills the picked hour in Mert's
// calendar, so the suggestions are ranked again and pop back in.
import { signal, computed, untrack } from "march";
import { FreeSlotFinder, type Attendee, type FreeSlot, type TimeRange } from "march/components/time/free-slot-finder";
import { Button } from "march/components/actions/button";
import type { ColorToken } from "march/theme";
import { ATTENDEES, FIRST } from "./playground.ts";

export const code = `<FreeSlotFinder attendees={organizers} duration={60} workHours={{ start: "09:00", end: "18:00" }}
  timeZone="Europe/Istanbul" bind:value={$meeting} onPick={(slot) => invite(slot)} />
// findFreeSlots([eceBusy, mertBusy], { duration: 60, from, to, workHours, step: 15 }) → best first`

type V = { attendees: string; duration: number; days: number; dayStart: number; dayEnd: number; step: number; workHours: boolean; quorum: string; fallback: boolean; limit: number; ruler: boolean; common: boolean; avatars: boolean; color: string; locale: string; motion: string; label: string };

const parse = (json: string): Attendee[] => { try { const x = JSON.parse(json || ATTENDEES); return Array.isArray(x) ? x : [] } catch { return [] } }

export default function FreeSlotFinderDemo(props: { values: V }) {
  const extra = signal<TimeRange[]>([])
  const people = computed((): Attendee[] => parse(props.values.attendees).map((a, i) => (i === 1 ? { ...a, busy: [...a.busy, ...extra()] } : a)))
  const meeting = signal<TimeRange | null>(null)
  const duration = signal(60)
  const last = signal("")
  // the Options panel's length is the starting value; the finder's own switch changes it too
  const fromPanel = computed(() => Number(props.values.duration))
  const busyMert = () => {
    const m = meeting()
    if (!m) { last.set("Önce bir saat seçin"); return }
    extra.set([...extra(), { start: m.start, end: m.end }])
    meeting.set(null)
    last.set("Mert o saate toplantı aldı: öneriler yeniden sıralandı")
  }
  // parts read once (ruler, rows, avatars, fallback): drawn again only when one of them changes
  const once = computed(() => [props.values.ruler, props.values.common, props.values.avatars, props.values.fallback, props.values.workHours].join("|"))
  return <div class="sc-col">
    {() => { duration.set(fromPanel()); return null }}
    {() => {
      once()
      const v = untrack(() => props.values)
      return untrack(() => <FreeSlotFinder attendees={people} date={FIRST} timeZone="Europe/Istanbul"
        label={() => props.values.label || "HADİ İzmir buluşması: ortak saat"}
        duration={duration} onDuration={(m: number) => duration.set(m)}
        days={() => Number(props.values.days)} dayStart={() => Number(props.values.dayStart)} dayEnd={() => Number(props.values.dayEnd)}
        step={() => Number(props.values.step)} limit={() => Number(props.values.limit)}
        workHours={v.workHours ? { start: "09:00", end: "18:00" } : null}
        quorum={() => (props.values.quorum === "all" ? undefined : Math.max(1, people().length - 1))}
        fallback={v.fallback} ruler={v.ruler} common={v.common} avatars={v.avatars}
        color={() => props.values.color as ColorToken} locale={() => props.values.locale}
        motion={() => (props.values.motion === "off" ? false : props.values.motion === "band" ? { chips: false, free: false } : true)}
        value={meeting} onPick={(s: FreeSlot) => last.set(`Davet hazır: ${s.start.slice(11)}–${s.end.slice(11)} · ${s.free}/${s.total} kişi`)} />)
    }}
    <div class="sc-row">
      <Button size="sm" variant="ghost" on:click={busyMert}>Mert'e toplantı eklendi</Button>
      <Button size="sm" variant="ghost" on:click={() => { extra.set([]); last.set("Takvimler ilk haline döndü") }}>Sıfırla</Button>
      <span role="status" class="m-muted">{last}</span>
    </div>
  </div>
}
