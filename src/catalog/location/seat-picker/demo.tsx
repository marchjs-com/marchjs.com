// Showcase stage for SeatPicker: the HADİ Sahnesi in İzmir (stage, three price zones on curved rows, wheelchair places)
// or a restaurant's tables. "Biri az önce aldı" books a seat as if someone else did, so the live-change flash shows.
import { signal, computed, effect, untrack } from "march";
import { SeatPicker, type SeatPlan, type SeatStatus } from "march/components/location/seat-picker";
import { PALETTES, hallPlan, tablesPlan } from "./playground.ts";
import { Button } from "march/components/actions/button";
import { refresh } from "march/icons";
import type { ColorToken } from "march/theme";

export const code = `<SeatPicker plan={hall} bind:value={$seats} status={$live} max={6} minTogether={2} gapRule="warn" />
// plan: { categories: [{ id: "vip", name: "Sahne önü", price: 1250, color: "brand-orange" }, …],
//   shapes: [{ kind: "stage", x: 450, y: 50, w: 420, h: 70, label: "Sahne", shape: "arc" }],
//   sections: [{ id: "front", name: "Sahne önü", category: "vip",
//     rows: seatRows({ labels: "ABCD", count: (i) => 16 + i * 2, x: 450, y: 160, curve: 560, gaps: [8] }) }, …] }
// tables: seatTable({ id: "t1", label: "1", x: 120, y: 120, chairs: 4 }) · whole: true books the whole table
// legend={["categories"]} summary={false} controls={["fit"]} minimap={false} motion={false}`

type V = { plan: string; max: number; legend: string; summary: boolean; motion: string; controls: string; minimap: boolean; palette: string; color: string; gapRule: string; minTogether: number; label: string }

// a fixed sold pattern (the same each visit): about a third of the hall is gone
const sold = (plan: SeatPlan): Record<string, SeatStatus> => {
  const out: Record<string, SeatStatus> = {};
  for (const s of plan.sections) for (const r of s.rows ?? []) for (const seat of r.seats) {
    let h = 0;
    for (const c of seat.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    if (seat.kind) continue;
    if (h % 7 < 2) out[seat.id] = "taken"; else if (h % 23 === 0) out[seat.id] = "held";
  }
  return out;
};

export default function SeatPickerDemo(props: { values: V }) {
  const plan = computed(() => { const c = PALETTES[props.values.palette] ?? PALETTES.brand!; return props.values.plan === "tables" ? tablesPlan(c) : hallPlan(c); });
  const live = signal<Record<string, SeatStatus>>({});
  const seats = signal<string[]>([]);
  const last = signal("");
  // a new plan (or palette) starts a fresh evening: picks and live sales reset
  effect(() => { const p = plan(); untrack(() => { live.set(sold(p)); seats.set([]); last.set(""); }); });
  const someoneBooks = () => {
    const p = plan(), st = live(), mine = new Set(seats());
    const all = p.sections.flatMap((s) => [...(s.rows ?? []).flatMap((r) => r.seats), ...(s.tables ?? []).flatMap((t) => t.seats)]);
    const free = all.filter((s) => (st[s.id] ?? s.status ?? "available") === "available" && !s.kind);
    // someone else likes the seats next to yours: half the time they take one of your seats, else one beside them
    const near = free.filter((s) => [...mine].some((id) => id.split("-")[0] === s.id.split("-")[0]));
    const pool = mine.size && Math.random() < 0.5 ? all.filter((s) => mine.has(s.id)) : near.length ? near : free;
    const seat = pool[Math.floor(Math.random() * pool.length)];
    if (!seat) return;
    live.set({ ...st, [seat.id]: "taken" });
    last.set(`Biri az önce ${seat.id} koltuğunu aldı`);
  };
  return <div class="sc-col">
    <div class="sc-row">
      <Button size="sm" icon={refresh} on:click={someoneBooks}>Biri az önce aldı</Button>
      <Button size="sm" variant="ghost" on:click={() => { live.set(sold(plan())); seats.set([]); last.set("") }}>Akşamı baştan başlat</Button>
    </div>
    {/* one picker for the whole visit: every option reaches it live (the plan redraws only when plan / palette change) */}
    <SeatPicker plan={plan} value={seats()} onChange={(ids: string[]) => seats.set(ids)} status={live} height={460}
      max={() => props.values.max || undefined} minTogether={() => props.values.minTogether || undefined}
      gapRule={() => (props.values.gapRule === "off" ? false : (props.values.gapRule as "warn" | "block"))}
      legend={() => (props.values.legend === "off" ? false : props.values.legend === "all" ? undefined : [props.values.legend as "categories" | "states"])}
      controls={() => (props.values.controls === "off" ? false : props.values.controls === "fit" ? ["fit" as const] : undefined)}
      summary={props.values.summary} minimap={() => props.values.minimap} label={() => props.values.label}
      motion={props.values.motion === "off" ? false : props.values.motion === "calm" ? { select: false, enter: false } : undefined}
      color={(props.values.color || undefined) as ColorToken | undefined} />
    <p class="m-muted" role="status">{() => last() || (props.values.motion === "off"
      ? "Hareket kapalı: seçim, yakınlaşma ve canlı satış anında değişir."
      : "Bir bölüme basın: plan o bölüme süzülür. Ctrl + tekerlek ya da iki parmakla yakınlaşın, sürükleyerek gezinin.")}</p>
  </div>
}
