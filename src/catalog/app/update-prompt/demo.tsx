// Showcase stage for UpdatePrompt: "Yeni sürüm" starts a pretend download (the bar fills), then the prompt says the new
// version is ready. "Yeniden yükle" here only pretends (a moment of busy, then the app is on the new version): the page
// is never reloaded. "Sonra" puts it away for the snooze time. Every option is read.
import { UpdatePrompt } from "march/components/app/update-prompt";
import { Button } from "march/components/actions/button";
import { onCleanup } from "march";

export const code = `<UpdatePrompt />                                       // follows march/sw: shows when a new version waits
<UpdatePrompt version="2.4" notes={["Daha hızlı arama", "Grafiklerde koyu tema"]} snooze={10 * 60e3} />
<UpdatePrompt state={$state} progress={$pct} onUpdate={() => reloadApp()} variant="band" position="top" />`

type V = { variant: string; position: string; version: string; notes: boolean; notesOpen: boolean; snooze: number; icon: boolean; motion: string };

export default function UpdatePromptDemo(props: { values: V }) {
  let $state: "idle" | "installing" | "ready" = "idle"
  let $pct = 0
  let $on = "1.8"
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))
  // the pretend download: 10 steps, then ready
  const step = () => { $pct = Math.min(100, $pct + 10); if ($pct >= 100) $state = "ready"; else timer = setTimeout(step, 180) }
  const start = () => { clearTimeout(timer); $pct = 0; $state = "installing"; timer = setTimeout(step, 180) }
  const update = () => new Promise<void>((done) => { timer = setTimeout(() => { $on = props.values.version || "2.0"; $state = "idle"; done() }, 800) })
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button size="sm" variant="primary" on:click={start}>Yeni sürüm</Button>
      <span sx={{ color: "muted", text: "sm" }}>{() => `Çalışan sürüm: ${$on}`}</span>
    </div>
    {() => {
      const v = props.values
      return <UpdatePrompt state={() => $state} progress={() => $pct} onUpdate={update}
        variant={v.variant as "card"} position={v.position as "inline"} version={v.version || undefined}
        notes={v.notes ? ["Sohbette dosya ekleme", "Daha hızlı arama", "Koyu temada grafikler"] : undefined} notesOpen={v.notesOpen}
        snooze={v.snooze === 0 ? false : v.snooze * 1000} icon={v.icon ? undefined : false}
        motion={v.motion === "off" ? false : (v.motion as "slide")} />
    }}
  </div>
}
