// Showcase stage for DownloadQueue: the offline library of the OfflineManager. "İndir" saves the site's synthesized
// files over a simulated slow network (offline-demo.ts): running downloads sit on top with speed and time left, the
// saved ones below with poster and size; the quota bar counts them against a 40 MB limit.
import { DownloadQueue } from "march/components/library/download-queue";
import { OfflineButton } from "march/components/library/offline-button";
import { Button } from "march/components/actions/button";
import { offline } from "march/managers/offline";
import { MEDIA, demoNetwork } from "../offline-demo.ts";

export const code = `<DownloadQueue onOpen={(item) => player.open(item.url)} clearButton />
<DownloadQueue group="Season 1" sort="name" quota={false} labels={{ title: "Episodes on this device" }} />`

type V = { group: string; sort: string; sorter: boolean; quota: boolean; persistButton: boolean; clearButton: boolean; compact: boolean; header: boolean; motion: boolean; ownLabels: boolean }

const OWN = { title: "Cihazımdakiler", downloading: "Yolda", saved: "Hazır", emptyTitle: "Henüz bir şey yok", empty: "Bir şarkı ya da bölüm indirin, burada görünür." }

export default function DownloadQueueDemo(props: { values: V }) {
  demoNetwork(150_000)
  let $opened = ""
  const saveAll = () => { for (const m of MEDIA) offline().save(m.src, { title: m.title, poster: m.poster, group: m.group }) }
  return <div class="sc-col">
    <div sx={{ flex: ["row", "wrap"], gap: 2 }} style={{ alignItems: "center" }}>
      <Button size="sm" variant="primary" on:click={saveAll}>Hepsini indir</Button>
      {MEDIA.map((m) => <OfflineButton src={m.src} title={m.title} poster={m.poster} group={m.group} variant="chip" size="sm" />)}
    </div>
    {() => {
      const v = { ...props.values }
      return <DownloadQueue group={v.group === "all" ? undefined : v.group} sort={v.sort as "newest"} sorter={v.sorter}
        quota={v.quota} persistButton={v.persistButton} clearButton={v.clearButton} header={v.header ? undefined : false}
        row={v.compact ? { variant: "compact" } : undefined} motion={v.motion} labels={v.ownLabels ? OWN : undefined}
        onOpen={(item) => { $opened = item.title || item.url }} />
    }}
    <p class="sc-demo-call">{() => $opened ? `Açılan: ${$opened}` : "Kaydedilen bir öğenin kapağına basın: onOpen çağrılır."}</p>
  </div>
}
