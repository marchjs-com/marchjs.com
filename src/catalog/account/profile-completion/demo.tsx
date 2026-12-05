// Showcase stage for ProfileCompletion: a new member's profile card. Press a step's button: the hook "opens" it for a
// moment and marks it done, the meter glides, the next best step moves on; at 100% the list folds away under a short
// celebration (Reset brings the steps back). The options pick the ring or the bar, the weights, the fold, the
// celebration, whether done steps stay and how the list moves.
import { ProfileCompletion } from "march/components/account/profile-completion"
import { Button } from "march/components/actions/button"

export const code = `<ProfileCompletion steps={steps} onAction={(s) => openEditor(s.id)} onComplete={() => toast("Hazırsın")} />`

type V = { variant: string; weights: boolean; collapse: boolean; celebrate: boolean; hideDone: boolean; motion: string }
type Step = { id: string; label: string; hint?: string; weight?: number; done?: boolean; action?: string }

const START: Step[] = [
  { id: "photo", label: "Profil fotoğrafı ekle", hint: "Ekip seni tanısın", weight: 2, done: true, action: "Yükle" },
  { id: "bio", label: "Kısa bir tanıtım yaz", hint: "İki cümle yeter", weight: 1, action: "Yaz" },
  { id: "phone", label: "Telefonunu doğrula", hint: "Hesap kurtarma için", weight: 3, action: "Doğrula" },
  { id: "skills", label: "Yeteneklerini ekle", weight: 2, action: "Ekle" },
  { id: "team", label: "Bir ekibe katıl", weight: 2, done: true, action: "Katıl" },
]
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function ProfileCompletionDemo(props: { values: V }) {
  let $steps: Step[] = START
  let $last = ""
  return <div sx={{ flex: "col", gap: 2 }} style={{ maxWidth: "34rem" }}>
    <div sx={{ flex: ["row", "wrap"], gap: 2 }}>
      <span class="sc-strip-label" aria-live="polite" style={{ flex: "1" }}>{() => $last || "Bir adımın düğmesine basın"}</span>
      <Button size="sm" variant="ghost" on:click={() => { $steps = START; $last = "" }}>Baştan</Button>
    </div>
    {() => {
      const v = props.values
      return <div sx={{ p: 3 }} style={{ borderRadius: "12px", background: "var(--m-surface-2)" }}>
        <ProfileCompletion steps={() => $steps} variant={v.variant as "ring"} weights={v.weights} collapse={v.collapse}
          celebrate={v.celebrate} hideDone={v.hideDone} motion={v.motion as "slide"}
          onAction={async (s: Step) => { await wait(700); $steps = $steps.map((x) => (x.id === s.id ? { ...x, done: true } : x)); $last = `Tamamlandı: ${s.label}` }}
          onComplete={() => { $last = "Profilin hazır 🎉" }} />
      </div>
    }}
  </div>
}
