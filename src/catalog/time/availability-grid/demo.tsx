// Showcase stage for AvailabilityGrid: coach Deniz's padel lessons in Alsancak, İzmir, next week. Book: students pick
// a group lesson (capacity 4); paint: Deniz marks when she can teach; group: her students' free times as a heat map,
// the best runs glowing. The button under the grid changes something in each mode, so its motion is visible.
import { signal, computed, untrack } from "march";
import { AvailabilityGrid, type BookSlot, type GridPerson, type TimeRange, type AvailabilityMode } from "march/components/time/availability-grid";
import { Button } from "march/components/actions/button";
import { todayIso, addDays } from "march/forms";
import type { ColorToken } from "march/theme";
import { startOfWeek } from "../../demo-util.ts";

export const code = `<AvailabilityGrid mode="book" slots={lessons} bind:value={$booking} from={monday} days={6}
  startHour={9} endHour={21} timeZone="Europe/Istanbul" onBook={(slot) => api.book(slot.id)} />
<AvailabilityGrid bind:value={$myHours} from={monday} days={5} />            // paint: drag your free times
<AvailabilityGrid mode="group" people={students} best={3} from={monday} />  // heat map, who is free, best runs glow`

type V = { mode: string; days: number; slot: number; startHour: number; endHour: number; weekly: boolean; timeZone: string; viewer: string; best: number; details: boolean; legend: boolean; help: string; color: string; readonly: boolean; locale: string; motion: string; label: string };

const monday = addDays(startOfWeek(todayIso(), 1), 7);
const at = (day: number, hm: string): string => `${addDays(monday, day)}T${hm}`;
const hour = (day: number, h: number, len = 60): TimeRange => ({ start: at(day, `${String(h).padStart(2, "0")}:00`), end: at(day, `${String(h + Math.floor(len / 60)).padStart(2, "0")}:${len % 60 ? "30" : "00"}`) });

// group lessons: weekday mornings and evenings, Saturday morning; some already filling up
const LESSONS: BookSlot[] = [
  ...[0, 1, 2, 3, 4].flatMap((d) => [10, 18, 19].map((h, k) => ({ id: `d${d}h${h}`, ...hour(d, h), capacity: 4, taken: (d * 3 + k * 2) % 5 }))),
  { id: "sat10", ...hour(5, 10, 90), capacity: 6, taken: 2, label: "Turnuva hazırlık" },
  { id: "sat12", ...hour(5, 12), capacity: 4, taken: 4 },
];
const DENIZ: TimeRange[] = [0, 1, 2, 3, 4].flatMap((d) => [{ start: at(d, "10:00"), end: at(d, "12:00") }, { start: at(d, "17:30"), end: at(d, "20:30") }]);
const STUDENTS: GridPerson[] = [
  { name: "Elif", available: [0, 2, 4].map((d) => ({ start: at(d, "18:00"), end: at(d, "21:00") })) },
  { name: "Kerem", available: [0, 1, 2, 3].map((d) => ({ start: at(d, "17:00"), end: at(d, "20:00") })) },
  { name: "Zeynep", available: [{ start: at(2, "09:00"), end: at(2, "13:00") }, { start: at(2, "18:30"), end: at(2, "21:00") }, { start: at(5, "10:00"), end: at(5, "14:00") }] },
  { name: "Mert", available: [1, 2, 3].map((d) => ({ start: at(d, "18:00"), end: at(d, "20:00") })) },
  { name: "Ayça", available: [0, 2, 4, 5].map((d) => ({ start: at(d, "10:00"), end: at(d, "12:00") })).concat([{ start: at(2, "19:00"), end: at(2, "21:00") }]) },
];
const NEWCOMERS: GridPerson[] = [
  { name: "Burak", available: [2, 3].map((d) => ({ start: at(d, "18:00"), end: at(d, "21:00") })) },
  { name: "Selin", available: [{ start: at(2, "17:00"), end: at(2, "20:00") }, { start: at(5, "09:00"), end: at(5, "12:00") }] },
];

export default function AvailabilityGridDemo(props: { values: V }) {
  const booking = signal<readonly TimeRange[]>([])
  const mine = signal<readonly TimeRange[]>(DENIZ)
  const lessons = signal<BookSlot[]>(LESSONS)
  const students = signal<GridPerson[]>(STUDENTS)
  const last = signal("")
  // one button per mode: something changes, so the grid's motion shows
  const act = () => {
    const m = props.values.mode
    if (m === "book") { lessons.set(lessons().map((s, i) => (i % 3 === 1 && (s.taken ?? 0) < (s.capacity ?? 1) ? { ...s, taken: (s.taken ?? 0) + 1 } : s))); last.set("Başka öğrenciler de yer ayırdı") }
    else if (m === "group") { const next = NEWCOMERS[students().length - STUDENTS.length]; students.set(next ? [...students(), next] : STUDENTS); last.set(next ? `${next.name} gruba katıldı` : "Grup ilk haline döndü") }
    else { const had = mine().length > 0; mine.set(had ? [] : DENIZ); last.set(had ? "Takvim temizlendi" : "Deniz'in saatleri geri geldi") }
  }
  const actText = () => (props.values.mode === "book" ? "Başkaları da rezerve etsin" : props.values.mode === "group" ? "Yeni öğrenci katılsın" : "Temizle / geri getir")
  // parts read once by the grid (legend, hint, panel, readonly): drawn again only when one of them changes
  // (the mode too: paint edits Deniz's hours, the other two the booking)
  const once = computed(() => [props.values.mode, props.values.legend, props.values.help, props.values.details, props.values.readonly].join("|"))
  return <div class="sc-col">
    {() => {
      once()
      const v = untrack(() => props.values)
      return untrack(() => <AvailabilityGrid
        mode={() => props.values.mode as AvailabilityMode} label={() => props.values.label || "Koç Deniz'in padel takvimi"}
        from={monday} days={() => Number(props.values.days)} slot={() => Number(props.values.slot)}
        startHour={() => Number(props.values.startHour)} endHour={() => Number(props.values.endHour)} weekly={() => props.values.weekly}
        timeZone={() => props.values.timeZone} viewerTimeZone={() => (props.values.viewer === "same" ? props.values.timeZone : props.values.viewer)}
        locale={() => props.values.locale} color={() => props.values.color as ColorToken}
        best={() => Number(props.values.best)} details={v.details} legend={v.legend} readonly={v.readonly}
        help={v.help === "off" ? false : v.help === "own" ? "Boş saatini seç, ders kartın hemen gelsin." : true}
        motion={() => (props.values.motion === "off" ? false : props.values.motion === "calm" ? { paint: false, heat: false, book: false } : true)}
        value={v.mode === "paint" ? mine : booking} slots={lessons} people={students}
        onBook={(s: BookSlot) => last.set(`Rezervasyon: ${s.label ?? "Grup dersi"} (${s.start.slice(11)})`)} />)
    }}
    <div class="sc-row">
      <Button size="sm" variant="ghost" on:click={act}>{actText}</Button>
      <span role="status" class="m-muted">{last}</span>
    </div>
  </div>
}
