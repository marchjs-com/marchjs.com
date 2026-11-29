// Live leaderboard, Angular: every player's score and "scored this frame" flag are signals (what the rows show); the
// order is a signal holding the player indexes, re-sorted from the last order on plain numbers. A @for tracked by
// player reuses rows and moves the ones whose place changed; a row's score and class refresh only for the players
// whose signals changed. Compiled ahead of time with the benchmark app (tools/gen-bench.mjs →
// ../../apps/angular.gen.js).
import { ChangeDetectionStrategy, Component, Input, signal, type WritableSignal } from "@angular/core"
import { mountRoot } from "../angular-host.ts"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

@Component({
  selector: "bench-rank", changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<table class="bt lb"><tbody>@for (i of order(); track i) {<tr [class]="up[i]!() ? on : ''"><td>{{ data[i]!.name }}</td><td>{{ data[i]!.team }}</td><td>{{ score[i]!() }}</td></tr>}</tbody></table>`,
})
class Rank {
  @Input({ required: true }) data!: Player[]
  @Input({ required: true }) score!: WritableSignal<number>[]
  @Input({ required: true }) up!: WritableSignal<boolean>[]
  @Input({ required: true }) order!: WritableSignal<number[]>
  readonly on = UP
}

export async function mount(host: HTMLElement, data: Player[]): Promise<ScenarioApp> {
  const pts = data.map((p) => p.score), score = pts.map((v) => signal(v)), up = data.map(() => signal(false))
  const cmp = byScore((i) => pts[i]!)
  const order = signal(data.map((p) => p.i).sort(cmp))
  let lit: number[] = []
  const app = await mountRoot(Rank, host, "bench-rank", { data, score, up, order })
  return {
    step: (s) => app.now(() => {
      for (const i of lit) up[i]!.set(false)
      lit = (s as Scored).map(([i, n]) => { score[i]!.set((pts[i]! += n)); up[i]!.set(true); return i })
      order.set(order().slice().sort(cmp))
    }),
    destroy: app.destroy,
  }
}
