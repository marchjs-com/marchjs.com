// Showcase stage for InstallPrompt: a plant-care app offers itself for the home screen. The demo shows it as the
// browser would offer it ("yüklenebilir") or as Safari on iPhone (the two steps); Install answers after a moment.
// The options change the look, the demo state, the benefits list and the icon.
import { InstallPrompt } from "march/components/device/install-prompt"
import { Button } from "march/ui"
import { storage } from "march/managers/storage"

export const code = `installPrompt()   // at start-up
<InstallPrompt appName="Yaprak" icon="/icon-192.png" description="Sulama hatırlatıcısı çevrimdışı da çalışır" />`

type V = { variant: string; demo: string; benefits: boolean; icon: boolean }

// a drawn app icon (a leaf), made into an image address in this page
const leaf = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="22" fill="#2f9e44"/><path d="M30 66c0-24 16-38 40-40-2 24-16 40-40 40z" fill="#d3f9d8"/><path d="M30 66l26-26" stroke="#2f9e44" stroke-width="4" stroke-linecap="round"/></svg>`], { type: "image/svg+xml" }))

export default function InstallPromptDemo(props: { values: V }) {
  let $n = 0
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Yükle'ye ya da Şimdi değil'e basın"}</span>
    <Button size="sm" variant="ghost" on:click={() => { storage().local.removeSync("install.snoozed"); $n++; $last = "" }}>Yeniden göster</Button>
    {() => {
      $n
      const v = props.values
      return <InstallPrompt variant={v.variant as "card"} demo={v.demo === "ios" ? "ios" : "available"} appName="Yaprak" icon={v.icon ? leaf : undefined}
        description="Sulama hatırlatıcısı çevrimdışı da çalışır" snooze={0}
        benefits={v.benefits ? ["Bağlantı olmadan da açılır", "Ana ekranda simgesi olur", "Kendi penceresinde çalışır"] : undefined}
        onInstall={(o: string) => { $last = `Sonuç: ${o}` }} onDismiss={() => { $last = "Şimdi değil" }} />
    }}
  </div>
}
