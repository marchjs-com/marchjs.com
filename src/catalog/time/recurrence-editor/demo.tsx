// Showcase stage for RecurrenceEditor: the HADİ series "Kordon'da Pazar Koşusu" (İzmir), starting Sunday 6 December
// 08:00. The quick buttons change the rule from outside so the sentence and the next dates move; every option of the
// panel reaches the editor.
import { signal, computed, untrack } from "march";
import { RecurrenceEditor, type RecurrencePreset, type RecurrencePresetDef } from "march/components/time/recurrence-editor";
import { Button } from "march/components/actions/button";

export const code = `let $rule = "FREQ=WEEKLY;BYDAY=SU"
<RecurrenceEditor bind:value={$rule} dtstart="2026-12-06T08:00" />
// presets={["weekly", "monthly", { value: "FREQ=WEEKLY;BYDAY=SA,SU", label: "Hafta sonları" }]} custom ends={false}
// sentence={false} previewCount={3} describe={(rule, locale) => …} renderOccurrence={(iso) => …} motion={false}
// parseRRule, formatRRule, expandRRule(rule, dtstart, { from, to, limit }), describeRRule(rule, "tr")`

type V = { value: string; presets: string; custom: string; ends: boolean; sentence: boolean; previewCount: number; locale: string; firstDay: string; color: string; disabled: boolean; motion: string };

const FEW: (RecurrencePreset | RecurrencePresetDef)[] = ["weekly", "monthly", { value: "FREQ=WEEKLY;BYDAY=SA,SU", label: "Hafta sonları" }, "custom"];

export default function RecurrenceEditorDemo(props: { values: V }) {
  const rule = signal(untrack(() => props.values.value) || "FREQ=WEEKLY;BYDAY=SU");
  // a new rule typed in the panel replaces the editor's value
  const typed = computed(() => props.values.value);
  const sync = () => { const v = typed(); untrack(() => { if (v && v !== rule()) rule.set(v); }); };
  const motion = () => (props.values.motion === "off" ? false : props.values.motion === "pop" ? { enter: "pop" as const, stagger: 60 } : true);
  // presets, custom, ends and sentence are read once: the editor is drawn again when one of them changes
  const parts = computed(() => [props.values.presets, props.values.custom, props.values.ends, props.values.sentence].join("|"));
  return <div class="sc-col">
    {() => { sync(); return null }}
    <div class="sc-row">
      <Button size="sm" on:click={() => rule.set("FREQ=WEEKLY;BYDAY=SU")}>Her Pazar</Button>
      <Button size="sm" variant="secondary" on:click={() => rule.set("FREQ=MONTHLY;BYDAY=1SU")}>Ayın ilk Pazarı</Button>
      <Button size="sm" variant="secondary" on:click={() => rule.set("FREQ=WEEKLY;INTERVAL=2;BYDAY=SA,SU;COUNT=8")}>2 haftada bir hafta sonu, 8 kez</Button>
    </div>
    {() => {
      parts()
      const v = untrack(() => props.values)
      return untrack(() => <RecurrenceEditor value={rule()} onChange={(r: string | null) => rule.set(r ?? "")} dtstart="2026-12-06T08:00" previewFrom="2026-12-06"
        presets={v.presets === "none" ? false : v.presets === "few" ? FEW : undefined}
        custom={v.custom === "auto" ? undefined : v.custom === "open"} ends={v.ends} sentence={v.sentence}
        previewCount={() => props.values.previewCount} locale={() => props.values.locale}
        firstDay={props.values.firstDay === "auto" ? undefined : Number(props.values.firstDay)}
        color={(props.values.color || undefined) as "brand-orange" | undefined} disabled={props.values.disabled} motion={motion}
        aria-label="Kordon'da Pazar Koşusu tekrarı" />)
    }}
    <p class="m-muted">{() => `RRULE: ${rule()}`}</p>
  </div>
}
