// Showcase stage for EmojiPicker: a message being written. The picked emoji go into the line above; with "onMore" the
// quick ReactionPicker row comes first and its "+" opens the full picker (the way chats use the two together).
import { signal } from "march";
import { EmojiPicker } from "march/components/entry/emoji-picker";
import { ReactionPicker } from "march/components/social/reaction-picker";

export const code = `let $text = ""
<EmojiPicker onPick={(e) => $text += e} />
<ReactionPicker onPick={react} onMore={() => $more = true} />`

type V = { columns: number; skinTones: boolean; recent: number; categories: boolean; search: boolean; preview: boolean; version: number; motion: boolean; more: boolean }

export default function EmojiPickerDemo(props: { values: V }) {
  const text = signal("Bu akşam maç var ")
  const open = signal(false)
  const add = (e: string): void => { text.set(text.peek() + e) }
  return <div class="sc-col">
    <p class="sc-row">{() => text()}</p>
    {() => {
      const v = props.values
      const picker = () => <EmojiPicker columns={v.columns} skinTones={v.skinTones} recent={v.recent} categories={v.categories} search={v.search}
        preview={v.preview} version={v.version} motion={v.motion} storageKey="showcase.emoji" onPick={(e) => { add(e); if (v.more) open.set(false) }} />
      if (!v.more) return picker()
      return <div class="sc-col">
        <ReactionPicker onPick={add} onMore={() => open.set(!open.peek())} />
        {() => (open() ? picker() : null)}
      </div>
    }}
  </div>
}
