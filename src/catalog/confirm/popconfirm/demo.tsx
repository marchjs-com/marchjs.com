// Showcase stage for Popconfirm: the comments under a post with a pretend server. Press a comment's trash button:
// a small popover asks before the comment goes. Escape or a press outside cancels, focus comes back to the button.
// The options change the tone, the placement, the line under the question, the icon, whether the server fails (the
// panel stays open with the error) and the entrance; the strip says what the hooks received.
import { Popconfirm } from "march/components/confirm/popconfirm"
import { IconButton, Avatar } from "march/ui"
import { later } from "../../demo-util.ts"

export const code = `<Popconfirm tone="danger" title="Yorum silinsin mi?" onConfirm={() => api.removeComment(c.id)}>
  <IconButton icon="lucide:trash-2" label="Yorumu sil" />
</Popconfirm>`

type V = { tone: string; placement: string; description: boolean; icon: boolean; fail: boolean; motion: string }
type C = { id: string; name: string; text: string }

const COMMENTS: C[] = [
  { id: "c1", name: "Elif Kaya", text: "Fotoğraflar harika olmuş, özellikle gün batımı!" },
  { id: "c2", name: "Mert Arslan", text: "Hangi lensle çektin bunları?" },
  { id: "c3", name: "Zeynep Demir", text: "Bir dahaki geziye ben de gelmek istiyorum 🙂" },
]
const CARD = { display: "flex", alignItems: "flex-start", border: "1px solid var(--m-border)", background: "var(--m-surface)" }

export default function PopconfirmDemo(props: { values: V }) {
  let $list: C[] = COMMENTS
  let $last = ""
  const why = (w: string) => (w === "cancel" ? "Vazgeç düğmesi" : w === "escape" ? "Escape" : "dışarıya basıldı")
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Bir yorumun çöp kutusuna bas"}</span>
    {() => {
      const v = props.values
      return <div sx={{ flex: "col", gap: 2 }} style={{ maxWidth: "34rem" }}>
        {() => $list.map((c) => <div sx={{ p: 3, gap: 3, radius: 3 }} style={CARD}>
          <Avatar name={c.name} size="sm" />
          <div sx={{ flex: "col", gap: 1 }} style={{ flex: "1 1 auto", minWidth: "0" }}><strong>{c.name}</strong><span sx={{ text: "sm" }}>{c.text}</span></div>
          <Popconfirm tone={v.tone as "danger"} placement={v.placement as "top"} icon={v.icon} motion={v.motion as "scale"}
            title="Yorum silinsin mi?" description={v.description ? "Yanıtlar konuşmada kalır." : undefined}
            labels={{ confirm: v.tone === "danger" ? "Sil" : "Kaldır", error: "Silinemedi" }}
            onCancel={(w: string) => { $last = `Vazgeçildi (${why(w)})` }}
            onConfirm={() => new Promise<void>((ok, no) => later(() => {
              if (v.fail) { $last = "Sunucu hata verdi: panel açık kaldı"; no(new Error("Bağlantı koptu")) }
              else { $list = $list.filter((x) => x.id !== c.id); $last = `${c.name} adlı kişinin yorumu silindi`; ok() }
            }, 700))}>
            <IconButton icon="lucide:trash-2" size="sm" label={`${c.name} adlı kişinin yorumunu sil`} />
          </Popconfirm>
        </div>)}
        {() => ($list.length ? null : <span sx={{ text: "sm", color: "muted" }}>Yorum kalmadı. Seçeneklerden birini değiştirince geri gelirler.</span>)}
      </div>
    }}
  </div>
}
