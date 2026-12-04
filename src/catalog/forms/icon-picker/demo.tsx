// Showcase stage for IconPicker: the chosen icon, the picker (inline or behind a button) for the Playground values.
// The smart search starts with a Turkish word ("çöp" finds trash through the synonyms); picks gather in the recent row.
import { signal } from "march";
import { IconPicker } from "march/components/forms/icon-picker";
import { ICONS } from "march/icons/catalog";
import { Icon } from "march/icons";

export const code = `let $icon = "plus"
<IconPicker value={$icon} onChange={(n) => $icon = n} />
<IconPicker inline query="çöp" recent={8} value={$icon} onChange={(n) => $icon = n} />`

type V = { inline: boolean; groups: boolean; none: boolean; size: string; query: string; synonyms: boolean; recent: number }

export default function IconPickerDemo(props: { values: V }) {
  const chosen = signal<string | null>("plus")
  // the showcase keeps its recent picks to itself (seeded so the row shows at once)
  const recents = signal<string[]>(["home", "trash", "settings", "heart"])
  return <div class="sc-col">
    <p class="m-muted">{() => (chosen() ? <span class="sc-row"><Icon of={ICONS[chosen()!]!} /> {chosen()}</span> : "Simge seçilmedi")}</p>
    {() => {
      const v = props.values
      return <IconPicker value={chosen} inline={v.inline} groups={v.groups ? undefined : false} none={v.none} size={v.size as "sm"} label="Düğme simgesi"
        query={v.inline ? v.query : undefined} synonyms={v.synonyms} recent={v.recent} recents={recents} />
    }}
  </div>
}
