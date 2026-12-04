// Showcase stage for OfflineButton: one button per synthesized file of the site. The downloads come over a simulated
// slow network (offline-demo.ts), so the ring fills, a press pauses and resumes, and the check is drawn when the file
// is saved. Long press or right click opens the menu (remove, retry); "Hız" changes the network's speed.
import { OfflineButton } from "march/components/library/offline-button";
import { MEDIA, demoNetwork } from "../offline-demo.ts";

export const code = `<OfflineButton src="/media/talk.mp4" title="Keynote" poster="/media/talk.jpg" />
<OfflineButton src={episode.url} title={episode.title} variant="chip" size="sm" group="Season 1" />
<OfflineButton src={song.url} variant="button" labels={{ download: "Save offline" }} motion={false} />`

type V = { src: string; variant: string; size: string; speed: number; percent: boolean; menu: boolean; color: string; ownLabels: boolean; motion: boolean }

const OWN = { download: "Cebime al", downloading: "Alınıyor", done: "Cebimde", pause: "Bekle", resume: "Devam" }

export default function OfflineButtonDemo(props: { values: V }) {
  let $phase = "idle"
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      demoNetwork(v.speed)
      return <div sx={{ flex: ["row", "wrap"], gap: 3 }} style={{ alignItems: "center" }}>
        {[MEDIA.find((m) => m.src.endsWith(v.src)) ?? MEDIA[0]!, ...MEDIA.filter((m) => !m.src.endsWith(v.src)).slice(0, 2)].map((m) => <OfflineButton src={m.src} title={m.title} poster={m.poster} group={m.group}
          variant={v.variant as "icon"} size={v.size as "md"} percent={v.percent} menu={v.menu}
          color={v.color === "default" ? undefined : v.color as "success"} labels={v.ownLabels ? OWN : undefined}
          motion={v.motion} onPhase={(p) => { $phase = `${m.title}: ${p}` }} />)}
      </div>
    }}
    <p class="sc-demo-call">{() => $phase === "idle" ? "Bir düğmeye basın." : $phase}</p>
  </div>
}
