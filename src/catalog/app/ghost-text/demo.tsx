// Showcase stage for GhostText: the reply box of a support inbox. Start typing ("Merhaba", "Siparişiniz", "Teşekkür")
// and the rest of a saved reply appears faintly after the caret: Tab or → takes it, Ctrl+→ one word, Escape drops it.
// The suggestions come from a local list of saved replies (the `suggest` hook below): no model, no network. The
// behaviour is put on the stage's own Textarea with ghostText(); every option is read.
import { ghostText, type GhostContext } from "march/components/app/ghost-text";
import { Textarea } from "march/components/forms/textarea";
import { onCleanup } from "march";

export const code = `ghostText(field, { suggest: ({ before, signal }) => complete(before, signal) })
extend([TextInput, Textarea], ghostTextExtension)        // then: <Textarea ghost={suggest} />
<Textarea ghost={({ before }) => replies.find((r) => r.startsWith(before))?.slice(before.length)} />`

type V = { debounce: number; minLength: number; accept: string; wordKey: boolean; source: string; motion: string };

const REPLIES = [
  "Merhaba, bize yazdığınız için teşekkür ederiz. Siparişinizi hemen kontrol ediyorum.",
  "Siparişiniz bugün kargoya verildi; takip numarası e-postanıza gönderildi.",
  "Teşekkür ederiz, iyi günlerde kullanın!",
  "İade talebiniz alındı, 3 iş günü içinde hesabınıza yansıyacak.",
]
const WORDS = ["kargo", "kargoya", "sipariş", "siparişiniz", "teşekkür", "teşekkürler", "iade", "değişim", "fatura", "takip"]

export default function GhostTextDemo(props: { values: V }) {
  let $taken = 0
  let field: HTMLTextAreaElement | null = null
  let stop: (() => void) | null = null
  onCleanup(() => stop?.())
  // the local "model": a saved reply that starts with what is written, or a word that finishes the last one
  const suggest = ({ before }: GhostContext): string | null => {
    if (props.values.source === "words") {
      const last = before.match(/(\S+)$/)?.[1]?.toLocaleLowerCase("tr") ?? ""
      const w = last && WORDS.find((x) => x.startsWith(last) && x !== last)
      return w ? w.slice(last.length) : null
    }
    const r = REPLIES.find((x) => x.toLocaleLowerCase("tr").startsWith(before.toLocaleLowerCase("tr")) && x.length > before.length)
    return r ? r.slice(before.length) : null
  }
  // the behaviour follows the options: put on again whenever one changes
  const attach = () => {
    const v = props.values
    stop?.()
    if (!field) return
    stop = ghostText(field, {
      suggest, debounce: v.debounce, minLength: v.minLength, wordKey: v.wordKey,
      acceptKeys: v.accept === "tab" ? ["Tab"] : ["Tab", "ArrowRight"],
      motion: v.motion === "off" ? false : (v.motion as "blur"), onAccept: () => { $taken = $taken + 1 },
    })
  }
  return <div class="sc-stage">
    {() => { void props.values.debounce; void props.values.minLength; void props.values.accept; void props.values.wordKey; void props.values.motion; attach(); return null }}
    <Textarea rows={4} ariaLabel="Yanıtınız" placeholder="“Merhaba”, “Siparişiniz” ya da “Teşekkür” yazmayı deneyin" ref={(el: HTMLTextAreaElement) => { field = el; attach() }} />
    <span sx={{ color: "muted", text: "sm" }}>{() => `Alınan öneri: ${$taken} · kaynak: ${props.values.source === "words" ? "kelimeler" : "kayıtlı yanıtlar"}`}</span>
  </div>
}
