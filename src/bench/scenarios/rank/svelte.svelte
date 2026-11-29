<!-- Live leaderboard, Svelte 5 (runes): the scores and the "scored this frame" flags are $state arrays (what the rows
     show); the order is $state.raw holding the player indexes, re-sorted from the last order on plain numbers; a keyed {#each} moves only the rows
     whose place changed. Compiled with fragments: "tree" (tools/gen-bench.mjs → svelte.gen.js). -->
<script>
  import { UP, byScore } from "./def.ts";
  let { data } = $props();
  const pts = data.map((p) => p.score);
  const score = $state(pts.slice());
  const up = $state(data.map(() => false));
  const cmp = byScore((i) => pts[i]);
  let order = $state.raw(data.map((p) => p.i).sort(cmp));
  let lit = [];
  export function step(s) {
    for (const i of lit) up[i] = false;
    lit = s.map(([i, n]) => { score[i] = pts[i] += n; up[i] = true; return i; });
    order = order.slice().sort(cmp);
  }
</script>

<table class="bt lb"><tbody>
  {#each order as i (i)}
    <tr class={up[i] ? UP : ""}><td>{data[i].name}</td><td>{data[i].team}</td><td>{score[i]}</td></tr>
  {/each}
</tbody></table>
