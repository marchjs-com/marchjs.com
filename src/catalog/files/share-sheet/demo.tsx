// Showcase stage for ShareSheet: share a trip post. Press Paylaş: where the system share sheet exists it opens first;
// with "ours" (or where there is none) a bottom sheet shows the link with Copy, e-mail, message, a QR code and a target
// of our own. The options change those parts; the strip says which target was used.
import { ShareSheet } from "march/components/files/share-sheet"
import { Button } from "march/ui"

export const code = `<ShareSheet bind:open={$open} data={{ title, url }} />`

type V = { native: string; qr: boolean; email: boolean; sms: boolean; own: boolean }

export default function ShareSheetDemo(props: { values: V }) {
  let $open = false
  let $last = "Paylaş'a basın"
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last}</span>
    <Button icon="lucide:share-2" variant="primary" on:click={() => { $open = true }}>Paylaş</Button>
    {() => {
      const v = props.values
      const built = [v.email ? "email" : null, v.sms ? "sms" : null].filter((x): x is "email" | "sms" => !!x)
      return <ShareSheet bind:open={$open} native={v.native === "off" ? false : v.native === "button" ? "button" : "first"} qr={v.qr} builtIn={built}
        data={{ title: "Kapadokya'da balon sabahı", text: "Fotoğraflar ve rota", url: "https://marchjs.com/files/share-sheet" }}
        targets={v.own ? [{ id: "board", label: "Panoya ekle", icon: "lucide:clipboard-list", onSelect: () => { $last = "Panoya eklendi" } }] : undefined}
        onShare={(t: string) => { $last = `Paylaşıldı: ${t}` }} />
    }}
  </div>
}
