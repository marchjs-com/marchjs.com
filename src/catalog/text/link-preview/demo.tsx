// Showcase stage for LinkPreview: a message being written with a pasted link. The preview's data comes from an unfurl
// hook (made-up data after a delay, nothing is fetched); the picture is a small SVG drawn here. The options change the
// look, the image, the loading time and the remove button.
import { LinkPreview, type LinkData } from "march/components/text/link-preview";
import { Button } from "march/components/actions/button";

export const code = `<LinkPreview url="https://marchjs.com" data={{ title: "MarchJS", description: "Hızlı, küçük, erişilebilir.", siteName: "MarchJS" }} />
<LinkPreview url={$pasted} unfurl={myUnfurl} variant="row" onRemove={() => $pasted = ""} />`

const ART = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 382 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c177"/><stop offset="1" stop-color="#eb6f92"/></linearGradient></defs><rect width="382" height="200" fill="url(#g)"/><circle cx="300" cy="60" r="34" fill="#fff" opacity=".55"/><path d="M0 160 Q 90 110 190 150 T 382 140 V200 H0Z" fill="#31748f" opacity=".75"/></svg>')}`

type V = { url: string; variant: string; image: boolean; delay: number; remove: boolean; motion: boolean }

export default function LinkPreviewDemo(props: { values: V }) {
  let $pasted = true
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => {
      const v = props.values
      const unfurl = (url: string, o: { signal: AbortSignal }) => new Promise<LinkData>((res) => {
        const id = setTimeout(() => res({ title: "Kapadokya'da gün doğumu: balon turu rehberi", description: "Kalkış saatleri, mevsimler ve fotoğraf için en iyi tepeler.", siteName: "Gezgin Notları", image: ART, url }), v.delay)
        o.signal.addEventListener("abort", () => clearTimeout(id))
      })
      return <div sx={{ flex: "col", gap: 2, p: 3 }} style={{ maxWidth: "34rem" }}>
        <p sx={{ text: "sm", color: "muted" }}>Mesaj: Hafta sonu için buna baksana 👇</p>
        {() => ($pasted
          ? <LinkPreview url={v.url} unfurl={unfurl} variant={v.variant as "card"} image={v.image} motion={v.motion}
            onRemove={v.remove ? () => { $pasted = false } : undefined} />
          : <Button size="sm" variant="secondary" on:click={() => { $pasted = true }}>Önizlemeyi geri getir</Button>)}
      </div>
    }}
  </div>
}
