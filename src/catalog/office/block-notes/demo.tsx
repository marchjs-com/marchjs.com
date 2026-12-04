// Showcase stage for BlockNotes: a weekly plan page. Type "/" for the block list, "# " or "- " for Markdown shortcuts,
// select text for the formatting bar, drag the ⋮⋮ handle to reorder. "Birlikte" puts two editors on one march/collab
// room inside the page: write in one, the other follows and shows where the other person is. Every option applies.
import { BlockNotes, type BlockNotesApi } from "march/components/office/block-notes"
import { CodeView } from "march/components/typography/code-view"
import { createCollab, memoryRoom } from "march/collab"

type Values = { together: boolean; handles: boolean; slash: boolean; shortcuts: boolean; toolbar: string; readonly: boolean; placeholder: string; output: boolean; motion: string }

const PAGE = `# Haftalık plan

Bu hafta **üç** iş var; biri bitti.

- [ ] Bütçe tablosunu bitir
- [x] Afiş tasarımını onayla
- [ ] Bahar buluşmasının davetini gönder

> Az ama öz: her gün bir iş.

## Notlar

1. Pazartesi: tedarikçiyle görüşme
2. Çarşamba: ekip toplantısı
`

const motionOf = (m: string) => (m === "off" ? false : m === "soft" ? { duration: 520, easing: "out", stagger: 50 } : true)

export default function BlockNotesDemo(props: { values: Values }) {
  const v = props.values
  let $md = PAGE
  let notes: BlockNotesApi | null = null
  const room = memoryRoom({ latency: 140 })
  const ada = createCollab({ base: { blocks: {} }, transport: room.join(), name: "Ada", color: "brand-blue" })
  const can = createCollab({ base: { blocks: {} }, transport: room.join(), name: "Can", color: "brand-orange" })
  const tools = () => (v.toolbar === "none" ? false : v.toolbar === "basic" ? ["bold", "italic"] as const : true)
  const editor = (collab: typeof ada | null, first: boolean) => (
    <BlockNotes markdown={first ? PAGE : undefined} collab={collab ?? undefined} handles={v.handles} slash={v.slash} shortcuts={v.shortcuts}
      toolbar={tools()} readonly={v.readonly} placeholder={v.placeholder} motion={motionOf(v.motion)}
      onChange={() => { if (first && notes) $md = notes.markdown() }} api={first ? (api: BlockNotesApi) => { notes = api } : undefined} />
  )
  return <div class={() => (v.output && !v.together ? "sc-ed-split" : "sc-ed-one")}>
    {() => (v.together ? <div class="sc-ss-two">{editor(ada, true)}{editor(can, false)}</div> : editor(null, true))}
    {() => (v.output && !v.together ? <CodeView code={$md} lang="md" label="Markdown çıktısı" /> : null)}
  </div>
}
