// Showcase stage for SafeEmbed: an open movie (Blender Foundation's "Big Buck Bunny", CC BY 3.0, © Blender Foundation |
// www.bigbuckbunny.org) behind the privacy card. Nothing loads from the video site until Play; the options change the
// source, the shape, the consent mode, the poster and the notice.
import { SafeEmbed } from "march/components/library/safe-embed";

export const code = `<SafeEmbed url="https://www.youtube.com/watch?v=aqz-KE-bpKQ" title="Big Buck Bunny" duration={634} />
<SafeEmbed url="https://vimeo.com/1084537" consent="remember" thumbnail="provider" />`

const SOURCES: Record<string, string> = {
  youtube: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  vimeo: "https://vimeo.com/1084537",
  start: "https://youtu.be/aqz-KE-bpKQ?t=1m30s",
  broken: "https://example.com/not-a-video",
};

type V = { source: string; title: string; aspect: string; consent: string; poster: string; thumbnail: boolean; notice: boolean; fallback: string; captions: boolean; motion: boolean };

export default function SafeEmbedDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      return <SafeEmbed url={SOURCES[v.source] ?? SOURCES.youtube!} title={v.title} duration={v.source === "vimeo" ? 596 : 634}
        aspect={Number(v.aspect)} consent={v.consent as "ask"} poster={v.poster === "plain" ? false : undefined}
        thumbnail={v.thumbnail ? "provider" : undefined} notice={v.notice ? undefined : false}
        fallback={v.fallback as "frame"} captions={v.captions} lang="tr" motion={v.motion} />
    }}
    <small>Big Buck Bunny © Blender Foundation | www.bigbuckbunny.org — CC BY 3.0</small>
  </div>
}
