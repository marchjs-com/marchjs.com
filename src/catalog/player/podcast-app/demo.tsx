// Showcase stage for PodcastApp: two shows built in code (sample.ts, no network) with our own synthesized episodes and
// transcripts. Every option changes the app: the page it opens on, sort, filter, "Yeni" window, the search / sort /
// filter controls, transcript / chapters / seek links, the mini player, the header and the page motion.
import { PodcastApp, type PodcastView } from "march/components/player/podcast-app"
import { sampleFeeds, MERAK_URL } from "./sample.ts"

export const code = `<PodcastApp feeds={[parsedFeed]} />
<PodcastApp feeds={$subs} onSubscribe={(f) => $subs = [...$subs, f.url]} view={{ page: "show", feed: url }} sort="oldest" filter="unplayed" />
<PodcastApp feeds={[feed]} transcript={false} timestamps={false} miniPlayer={{ theme: "cover" }} header={false} />`

type V = { feeds: string; view: string; sort: string; filter: string; newDays: number; search: boolean; sorting: boolean; filtering: boolean
  transcript: boolean; chapters: boolean; timestamps: boolean; miniPlayer: string; header: boolean; motion: boolean }

const VIEWS: Record<string, PodcastView | undefined> = {
  shows: undefined,
  show: { page: "show", feed: MERAK_URL },
  episode: { page: "episode", feed: MERAK_URL, episode: "merak-5" },
  queue: { page: "queue" },
}

export default function PodcastAppDemo(props: { values: V }) {
  const all = sampleFeeds()
  // the app reads its options when it is built, so every change builds it again
  return <div class="sc-col">{() => {
    const v = props.values
    return <PodcastApp feeds={v.feeds === "two" ? all : [all[0]!]} view={VIEWS[v.view]} sort={v.sort as "newest" | "oldest"} filter={v.filter as "all" | "unplayed" | "started"}
      newDays={v.newDays} search={v.search} sorting={v.sorting} filtering={v.filtering} transcript={v.transcript} chapters={v.chapters} timestamps={v.timestamps}
      miniPlayer={v.miniPlayer === "off" ? false : v.miniPlayer === "cover" ? { theme: "cover" } : undefined} header={v.header ? undefined : false}
      motion={v.motion} storageKey="site.podcast-app" resume={false} />
  }}</div>
}
