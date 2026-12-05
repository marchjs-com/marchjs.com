// Showcase stage for UnsavedChangesBar: a profile form. Change the name, the bio or a switch: the bar slides up with the
// number of unsaved changes. Save (or Ctrl / ⌘ + S, also while typing) runs a pretend request: busy, then "saved"; with
// "first save fails" on, the first try fails and the bar shows why. "Leave the page" asks the dirty-state manager, as a
// router link would: answer "Stay" and the bar shakes (or pulses) to show where to save.
import { UnsavedChangesBar } from "march/components/settings/unsaved-changes-bar"
import { diffSettings } from "march/components/settings/settings-transfer"
import { TextInput } from "march/components/forms/text-input"
import { Textarea } from "march/components/forms/textarea"
import { Toggle } from "march/components/forms/toggle"
import { Button } from "march/components/actions/button"
import { dirtyState } from "march/managers/dirty"

export const code = `<UnsavedChangesBar count={changes.length} onSave={save} onDiscard={revert} />`

type V = { placement: string; motion: string; attention: string; hotkey: boolean; fail: boolean; savedFor: number }
type Profile = { name: string; bio: string; publicProfile: boolean; mentions: boolean }

const START: Profile = { name: "Deniz Yıldız", bio: "Kahve, kitap ve uzun yürüyüşler.", publicProfile: true, mentions: false }

export default function UnsavedChangesBarDemo(props: { values: V }) {
  let $saved: Profile = { ...START }
  let $draft: Profile = { ...START }
  let $note = ""
  let tries = 0
  const set = (patch: Partial<Profile>) => { $draft = { ...$draft, ...patch } }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $note || "Bir alanı değiştirin; Ctrl / ⌘ + S ile de kaydedebilirsiniz"}</span>
    {() => {
      const v = props.values
      tries = 0
      const save = () => new Promise<void>((ok, fail) => setTimeout(() => {
        tries++
        if (v.fail && tries === 1) { fail(new Error("Bağlantı koptu")); return }
        $saved = { ...$draft }; $note = "Profil kaydedildi"; ok()
      }, 800))
      return <div sx={{ flex: "col", gap: 2, p: 3 }} style={{ position: "relative", height: "22rem", overflow: "auto", borderRadius: "12px", background: "var(--m-surface-2)" }}>
        <TextInput aria-label="Ad" value={$draft.name} onChange={(x: string) => set({ name: x })} />
        <Textarea aria-label="Hakkında" rows={3} value={$draft.bio} onChange={(x: string) => set({ bio: x })} />
        <Toggle label="Herkese açık profil" value={$draft.publicProfile} onChange={(x: unknown) => set({ publicProfile: !!x })} />
        <Toggle label="Etiketlenince haber ver" value={$draft.mentions} onChange={(x: unknown) => set({ mentions: !!x })} />
        <div sx={{ flex: "row", gap: 1 }}>
          <Button size="sm" variant="ghost" onClick={async () => { $note = (await dirtyState().confirmLeave()) ? "Sayfadan çıkıldı (değişiklikler kaybolurdu)" : "Sayfada kalındı" }}>Sayfadan ayrıl</Button>
        </div>
        <div sx={{ flex: "grow" }} />
        <UnsavedChangesBar count={() => diffSettings($saved, $draft).length} name="Profil" onSave={save}
          onDiscard={() => { $draft = { ...$saved }; $note = "Değişiklikler atıldı" }} onError={() => { $note = "Kaydedilemedi: tekrar deneyin" }}
          placement={v.placement as "floating"} motion={v.motion as "slide"} attention={v.attention as "shake"}
          hotkey={v.hotkey ? undefined : false} savedFor={v.savedFor} />
      </div>
    }}
  </div>
}
