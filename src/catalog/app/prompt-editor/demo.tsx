// Showcase stage for PromptEditor: writing the product description prompt of a small shop. Type {{name}} anywhere and
// a chip and a field appear; "Çalıştır" (or Ctrl+Enter) streams one column per variant through a local pretend model
// written below (it only rearranges the filled prompt: no model, no network), so the columns differ and the word diff
// has something to mark. Templates are kept in the stage's own list. Every option is read.
import { PromptEditor, type PromptRunContext, type PromptTemplate } from "march/components/app/prompt-editor";

export const code = `<PromptEditor bind:system={$system} bind:user={$user} bind:vars={$vars}
  run={async function* ({ prompt, variant, signal }) { yield* myModel(prompt, { temperature: variant.temperature, signal }) }}
  variants={[{ id: "a", label: "Kesin", temperature: 0.2 }, { id: "b", label: "Yaratıcı", temperature: 0.9 }]} diff
  templates={$templates} bind:active={$active} onSave={saveTemplate} onRename={renameTemplate} />`

type V = { variants: number; diff: boolean; systemSection: boolean; templates: boolean; tokens: boolean; mono: boolean; rows: number; speed: number; motion: string };

const VARIANTS = [
  { id: "a", label: "Kesin", hint: "sıcaklık 0.2" },
  { id: "b", label: "Yaratıcı", hint: "sıcaklık 0.9" },
  { id: "c", label: "Kısa", hint: "en çok 40 kelime" },
]
const STYLE: Record<string, (s: string) => string> = {
  a: (s) => `${s} Kaliteli malzeme, özenli işçilik ve hızlı kargo.`,
  b: (s) => `Hayal et: ${s} Her sabah biraz daha keyifli, her akşam biraz daha sıcak.`,
  c: (s) => s.split(" ").slice(0, 12).join(" ") + "…",
}

export default function PromptEditorDemo(props: { values: V }) {
  let $system = "Bir el yapımı ürün mağazası için kısa, samimi ürün açıklamaları yazarsın."
  let $user = "{{urun}} için {{kelime:60}} kelimelik bir açıklama yaz. Ton: {{ton:sıcak}}. Emoji kullan: {{emoji}}"
  let $vars: Record<string, string | number | boolean> = { urun: "Ege zeytinyağlı sabun" }
  let $templates: PromptTemplate[] = [
    { id: "t1", name: "Ürün açıklaması", system: $system, user: $user, vars: { urun: "Ege zeytinyağlı sabun" } },
    { id: "t2", name: "Kampanya e-postası", user: "{{kampanya}} için {{kitle:sadık müşteriler}} kitlesine kısa bir e-posta yaz." },
  ]
  let $active: string | null = "t1"
  // the pretend model: the filled prompt, rewritten per variant, streamed word by word
  const run = async function* ({ user, vars, variant, signal }: PromptRunContext) {
    const base = `${vars.urun ?? "Ürün"}, ${String(vars.ton ?? "sıcak")} bir dille: ${user.split(".")[0]}.`
    const text = (STYLE[variant.id] ?? STYLE.a!)(base)
    for (const w of text.split(/(?<=\s)/)) {
      if (signal.aborted) return
      yield w
      await new Promise((r) => setTimeout(r, props.values.speed))
    }
  }
  return <div class="sc-stage">
    {() => {
      const v = props.values
      return <PromptEditor system={$system} setSystem={(x: string) => { $system = x }} user={$user} setUser={(x: string) => { $user = x }}
        vars={$vars} setVars={(x: Record<string, string | number | boolean>) => { $vars = x }}
        variables={{ kelime: { label: "Kelime sayısı" }, ton: { hint: "sıcak, resmî ya da eğlenceli" }, emoji: { default: false, label: "Emoji" } }}
        run={run} variants={VARIANTS.slice(0, v.variants)} diff={v.diff} systemSection={v.systemSection}
        templates={v.templates ? () => $templates : undefined} active={$active} setActive={(id: string | null) => { $active = id }}
        onSave={(t) => { const id = t.id ?? `t${$templates.length + 1}`; $templates = [...$templates.filter((x) => x.id !== id), { ...t, id, name: t.name }]; $active = id }}
        onRename={(t, name) => { $templates = $templates.map((x) => (x.id === t.id ? { ...x, name } : x)) }}
        countTokens={v.tokens ? undefined : false} mono={v.mono} rows={v.rows}
        motion={v.motion === "off" ? false : "pop"} />
    }}
  </div>
}
