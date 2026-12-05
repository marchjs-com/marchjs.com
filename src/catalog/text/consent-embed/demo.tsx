// Showcase stage for ConsentEmbed: a community page with a poll from "another site". Nothing loads until "Load
// content"; the framed page is one of this site's own (public/embed/poll.html: frame-src 'self'), so the demo sends
// nothing anywhere. The "not allowed" source is a map host this site's CSP does not allow: the browser refuses the
// frame before any request and the card offers a link instead. The options change the source, consent mode, shape,
// notice and motion.
import { ConsentEmbed } from "march/components/text/consent-embed";
import { appUrl } from "march/base";

export const code = `<ConsentEmbed src="https://maps.example.com/embed?q=Kadıköy" title="Ofisimiz" provider="Örnek Harita" consent="remember" />
<ConsentEmbed src="https://forms.example.com/f/123" title="Başvuru formu" height={520} sandbox="allow-scripts allow-forms" />`

type V = { title: string; source: string; consent: string; aspect: string; notice: boolean; motion: boolean }

export default function ConsentEmbedDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      const blocked = v.source === "blocked"
      const src = blocked ? "https://www.openstreetmap.org/export/embed.html?bbox=29.02,40.98,29.04,40.99" : new URL(appUrl("embed/poll.html"), location.href).href
      return <div style={{ maxWidth: "40rem" }}>
        <ConsentEmbed src={src} title={v.title} provider={blocked ? "OpenStreetMap" : "Anket Servisi"} description={blocked ? "Kadıköy, İstanbul" : "3 seçenek · 128 oy"}
          consent={v.consent as "ask"} aspect={Number(v.aspect)} notice={v.notice ? undefined : false} motion={v.motion} sandbox="" />
      </div>
    }}
  </div>
}
