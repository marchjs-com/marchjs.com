<!-- To-do list, Svelte 5 (runes): the items are deep $state (each item's text and done are reactive), the filter is
     $state; the visible items and the open count are $derived (with "all" the visible list is the list itself); a keyed
     {#each} adds and removes only the items whose visibility changed. Compiled with fragments: "tree"
     (tools/gen-bench.mjs → svelte.gen.js). -->
<script>
  import { DONE, shows, left } from "./def.ts";
  let { data } = $props();
  let items = $state(data.map((t) => ({ ...t })));
  let f = $state(0);
  const visible = $derived(f === 0 ? items : items.filter((t) => shows(f, t.done)));
  const open = $derived.by(() => { let n = 0; for (const t of items) if (!t.done) n++; return n; });
  const find = (id) => items.find((t) => t.id === id);
  export function step(a) {
    if (a.t === "toggle") { const t = find(a.id); t.done = !t.done; }
    else if (a.t === "add") items.push({ id: a.id, text: a.text, done: false });
    else if (a.t === "del") items.splice(items.findIndex((t) => t.id === a.id), 1);
    else if (a.t === "filter") f = a.f;
    else find(a.id).text = a.text;
  }
</script>

<div class="td">
  <ul class="td-list">
    {#each visible as t (t.id)}
      <li class={t.done ? DONE : ""}><input type="checkbox" checked={t.done} /><span>{t.text}</span></li>
    {/each}
  </ul>
  <p class="td-left">{left(open)}</p>
</div>
