// Showcase stage for OfflineBand: a small notes app. "Çevrimdışı ol" cuts the (pretend) connection: the band slides in
// and the notes you add queue up; "Yeniden bağlan" brings it back, the band turns into "back online" and leaves. The
// stage drives the band with `online`, so the real connection of your browser is never touched. Every option is read.
import { OfflineBand } from "march/components/app/offline-band";
import { Button } from "march/components/actions/button";
import { Card } from "march/components/data/card";

export const code = `<OfflineBand />                                              // follows the browser's connection
<OfflineBand queued={$pending} onRetry={() => sync()} tone="warn" />
<OfflineBand online={$online} position="inline" texts={{ offline: "Bağlantı yok", back: "Geri geldin" }} />`

type V = { position: string; tone: string; queued: boolean; retry: boolean; backFor: number; offline: string; motion: string };

export default function OfflineBandDemo(props: { values: V }) {
  let $online = true
  let $notes: string[] = ["Kordon'da koşu: 07.30", "Kahve: Alsancak"]
  let $pending = 0
  const add = () => { $notes = [...$notes, `Yeni not ${$notes.length + 1}`]; if (!$online) $pending = $pending + 1 }
  // retry: the pretend server answers after a moment; the band's button stays busy until then
  const retry = () => new Promise<void>((done) => setTimeout(() => { $online = true; $pending = 0; done() }, 900))
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button size="sm" variant={() => ($online ? "primary" : "secondary")} on:click={() => { $online = !$online; if ($online) $pending = 0 }}>
        {() => ($online ? "Çevrimdışı ol" : "Yeniden bağlan")}
      </Button>
      <Button size="sm" variant="ghost" on:click={add}>Not ekle</Button>
    </div>
    <Card>
      {() => {
        const v = props.values
        return <OfflineBand online={() => $online} position={v.position as "inline"} tone={v.tone as "ink"}
          queued={() => (v.queued ? $pending : 0)} onRetry={v.retry ? retry : undefined} backFor={v.backFor}
          texts={v.offline ? { offline: v.offline } : undefined}
          motion={v.motion === "off" ? false : (v.motion as "slide")} />
      }}
      <ul sx={{ flex: "col", gap: 1, p: 3, m: 0 }}>
        {() => $notes.map((n) => <li>{n}</li>)}
      </ul>
    </Card>
  </div>
}
