// Showcase stage for HoldButton: a project's danger zone with a pretend server. Press and hold the button (or hold
// Space / Enter on it): the fill sweeps across, letting go early springs it back, and at the end the project is
// deleted after a short wait. The options change the look (fill or a ring around an icon button), the tone, how long
// to hold, whether the server fails (the error and the retry) and the motion; the strip says what the hooks received.
import { HoldButton } from "march/components/confirm/hold-button"
import { later } from "../../demo-util.ts"

export const code = `<HoldButton tone="danger" icon="lucide:trash-2" onConfirm={() => api.deleteProject(id)}>
  Silmek için basılı tut
</HoldButton>`

type V = { variant: string; tone: string; duration: number; fail: boolean; motion: string }

export default function HoldButtonDemo(props: { values: V }) {
  let $last = ""
  const server = (fail: boolean) => () => new Promise<void>((ok, no) => later(() => {
    if (fail) { $last = "Sunucu yanıt vermedi: hata gösterildi, yeniden basılı tutabilirsin"; no(new Error("Bağlantı koptu")) }
    else { $last = "“Bahar kampanyası” projesi silindi"; ok() }
  }, 900))
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Düğmeye basılı tut (ya da odaklanıp Boşluk / Enter tuşunu basılı tut)"}</span>
    {() => {
      const v = props.values
      return <div sx={{ p: 4, gap: 3, radius: 3 }} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", maxWidth: "40rem", border: "1px solid var(--m-border)", background: "var(--m-surface)" }}>
        <div sx={{ flex: "col", gap: 1 }} style={{ minWidth: "12rem", flex: "1 1 14rem" }}>
          <strong>Projeyi sil</strong>
          <span sx={{ text: "sm", color: "muted" }}>“Bahar kampanyası” ve 48 dosyası kalıcı olarak silinir. Bu geri alınamaz.</span>
        </div>
        <HoldButton variant={v.variant as "fill"} tone={v.tone as "danger"} duration={v.duration} icon="lucide:trash-2"
          labels={{ label: "Silmek için basılı tut", holding: "Bırakma…", done: "Silindi", busy: "Siliniyor…" }}
          onCancel={(p: number) => { $last = `Erken bırakıldı: %${Math.round(p * 100)} dolmuştu` }}
          onConfirm={server(v.fail)} motion={v.motion as "spring"}>Silmek için basılı tut</HoldButton>
      </div>
    }}
  </div>
}
