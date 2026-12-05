// Showcase stage for OnboardingChecklist: a new shop owner's first steps with pretend actions. Press a step's button
// (it "works" for a moment, then the step ticks and the next one opens), skip the optional one, fold the card into its
// pill and open it again; at 100% a short burst and the final message. The options change the floating corner, the
// ring, Skip, the celebration, the final message, whether an action fails and the motion; the strip says the hooks.
import { OnboardingChecklist } from "march/components/guide/onboarding-checklist"
import { Button } from "march/ui"
import { later } from "../../demo-util.ts"

export const code = `<OnboardingChecklist steps={steps} bind:done={$done} onAction={(step) => run(step)}
  onDismiss={() => settings.hideChecklist()} />`

type V = { floating: boolean; ring: boolean; skippable: boolean; celebrate: boolean; finalMessage: boolean; fail: boolean; motion: string }

export default function OnboardingChecklistDemo(props: { values: V }) {
  let $done: string[] = ["account"]
  let $last = ""
  let $hidden = false
  const restart = () => { $done = ["account"]; $hidden = false; $last = "Liste baştan başladı" }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Bir adımın düğmesine bas; kartı küçültüp yeniden aç"}</span>
    {() => {
      const v = props.values
      const steps = [
        { id: "account", title: "Hesabını oluştur", description: "E-postanı doğruladın, hoş geldin!" },
        { id: "logo", title: "Mağazana logo ekle", description: "Kare bir görsel en iyisi; vitrinde ve faturalarda görünür.", action: "Logo yükle", icon: "lucide:image" },
        { id: "product", title: "İlk ürününü ekle", description: "Ad, fiyat ve bir fotoğraf yeterli; ayrıntıları sonra eklersin.", action: "Ürün ekle", icon: "lucide:package" },
        { id: "invite", title: "Ekip arkadaşını davet et", description: "Siparişleri birlikte yönetin.", action: "Davet et", icon: "lucide:user-plus", skippable: v.skippable },
        { id: "payment", title: "Ödeme yöntemini bağla", description: "Kart ve havale ile ödeme al.", action: "Bağla", icon: "lucide:credit-card" },
      ]
      // the stage keeps a floating card inside itself: a transform makes it the box `position: fixed` is placed in
      return <div style={{ position: "relative", minHeight: "30rem", transform: "translateZ(0)", borderRadius: "12px", background: "var(--m-surface-2)", padding: "16px" }}>
        {() => ($hidden ? <Button size="sm" on:click={restart}>Listeyi geri getir</Button> : <OnboardingChecklist steps={steps} done={() => $done} setDone={(d: string[]) => { $done = d }}
          floating={v.floating} ring={v.ring} celebrate={v.celebrate} finalMessage={v.finalMessage} motion={v.motion as "pop"}
          labels={{ title: "Mağazanı kur" }}
          onAction={(s: { id: string; title: string }) => new Promise<boolean>((ok, no) => later(() => {
            if (v.fail && s.id === "payment") { $last = "Bağlantı kurulamadı: hata adımın altında"; no(new Error("Ödeme sağlayıcısına ulaşılamadı")) }
            else { $last = `“${s.title}” tamamlandı`; ok(true) }
          }, 600))}
          onSkip={(s: { title: string }) => { $last = `“${s.title}” atlandı` }}
          onComplete={() => { $last = "Tüm adımlar bitti!" }}
          onDismiss={() => { $hidden = true; $last = "Liste kapatıldı" }} />)}
      </div>
    }}
  </div>
}
