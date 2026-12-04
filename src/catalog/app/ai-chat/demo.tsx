// Showcase stage for AiChat: "Rota", the trip assistant of a travel app. There is no model behind it: `respond` is a
// small local streamer written below (canned Turkish answers, a pretend weather tool, numbered sources), so the demo
// makes no network call. Ask anything, or pick a starter prompt: the answer streams word by word, the tool card spins
// and checks, citation chips light their source. Stop aborts through the AbortSignal. Every option is read.
import { AiChat, type AiChatChunk, type AiRespondContext } from "march/components/app/ai-chat";

export const code = `<AiChat respond={async function* ({ messages, signal }) { yield* myModel(messages, signal) }}
  suggestions={["Kapadokya'da 2 gün planla", "Faturamı açıkla"]} onFeedback={(m, v) => rate(m.id, v)} />
// march/ai streams the user's own provider: respond={({ messages, signal }) => chat({ provider, key, model, messages, signal }).then((r) => r.text)}`

type V = { speed: number; density: string; avatars: boolean; suggestions: boolean; feedback: boolean; actions: boolean; jump: boolean; name: string; color: string; motion: string };

const wait = (ms: number, signal: AbortSignal) => new Promise<void>((done) => { const t = setTimeout(done, ms); signal.addEventListener("abort", () => { clearTimeout(t); done() }, { once: true }) })

// the canned answers: Markdown with a list, a code block or citation markers [1] [2]
const TRIP = `Kapadokya için **iki günlük** bir plan:

1. **1. gün:** Göreme Açık Hava Müzesi, öğleden sonra Kızılçukur Vadisi'nde gün batımı yürüyüşü [1].
2. **2. gün:** Sabah balon turu (hava uygunsa), ardından Derinkuyu Yeraltı Şehri [2].

Hava yarın açık görünüyor, balon için iyi bir gün.`
const BILL = "Faturandaki satırlar:\n\n- **Tüketim bedeli:** kullandığın kWh × birim fiyat\n- **Dağıtım bedeli:** elektriğin evine taşınması\n- **Vergiler:** KDV ve enerji fonu\n\nToplamı kendin hesaplamak istersen:\n\n```ts\nconst toplam = (kwh * birimFiyat + dagitim) * 1.2\n```"
const OTHER = "Bunu bir gezi planına çevirebilirim. Kaç gün, kaç kişi ve hangi şehir olduğunu yazar mısın?"

async function* answer({ messages, signal }: AiRespondContext, speed: number): AsyncGenerator<AiChatChunk> {
  const q = messages[messages.length - 1]?.content.toLocaleLowerCase("tr") ?? ""
  const trip = /kapadokya|gezi|plan/.test(q)
  yield { reasoning: "Sorunun konusu belirleniyor, gerekiyorsa hava durumuna bakılacak." }
  await wait(500, signal)
  if (trip) {
    yield { tool: { id: "w1", name: "hava_durumu", input: { yer: "Göreme", gun: "yarın" }, status: "running" } }
    await wait(900, signal)
    yield { tool: { id: "w1", status: "done", output: { durum: "açık", ruzgar_kmh: 6, sicaklik: 9 } } }
    yield { cite: { id: "goreme", title: "Göreme Açık Hava Müzesi: ziyaret saatleri", href: "#goreme" } }
    yield { cite: { id: "derinkuyu", title: "Derinkuyu Yeraltı Şehri", href: "#derinkuyu" } }
  }
  const text = trip ? TRIP : /fatura/.test(q) ? BILL : OTHER
  for (const piece of text.split(/(?<=\s)/)) {
    if (signal.aborted) return
    yield piece
    await wait(speed, signal)
  }
}

export default function AiChatDemo(props: { values: V }) {
  let $said = ""
  return <div class="sc-stage">
    <div style={{ blockSize: "30rem" }}>
      {() => {
        const v = props.values
        const m = v.motion
        return <AiChat respond={(ctx: AiRespondContext) => answer(ctx, v.speed)} name={v.name || "Rota"} density={v.density as "comfortable"}
          avatars={v.avatars} jump={v.jump} actions={v.actions} color={(v.color || undefined) as "primary"}
          suggestions={v.suggestions ? ["Kapadokya'da 2 günlük gezi planla", { label: "Faturamı açıkla", prompt: "Elektrik faturamı satır satır açıkla" }] : undefined}
          onFeedback={v.feedback ? (_m, value) => { $said = value === "up" ? "Teşekkürler, iyi yanıt olarak kaydedildi" : value === "down" ? "Geri bildirim alındı" : "" } : undefined}
          motion={m === "off" ? false : m === "nowords" ? { words: false } : m === "nocaret" ? { caret: false } : true} />
      }}
    </div>
    <p class="sc-demo-call" aria-live="polite">{() => $said}</p>
  </div>
}
