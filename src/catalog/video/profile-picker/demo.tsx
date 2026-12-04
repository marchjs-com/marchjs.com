// Showcase stage for ProfilePicker: "Kim izliyor?" with four profiles (one kids, one locked with PIN 1234). Arrows
// move, Enter picks; a wrong PIN shakes. Every option reaches a prop.
import { ProfilePicker, type ViewerProfile } from "march/components/video/profile-picker"
import { signal } from "march"

export const code = `<ProfilePicker profiles={profiles} onPick={(p) => use(p)} verifyPin={(p, code) => api.checkPin(p.id, code)} onAdd={add} />`

export const PROFILES: ViewerProfile[] = [
  { id: "ayse", name: "Ayşe", avatar: "/media/cover-1.jpg", color: "brand-orange" },
  { id: "mert", name: "Mert", color: "brand-blue", locked: true },
  { id: "ece", name: "Ece", avatar: "/media/cover-3.jpg", color: "brand-green" },
  { id: "cocuk", name: "Çocuklar", color: "brand-pink", kids: true, maxRating: "7+" },
]

export interface ProfilePickerValues { size: string; manageButton: boolean; add: boolean; kidsTag: boolean; kidsRing: boolean; lockMark: boolean; heading: boolean; motion: string }

export default function ProfilePickerDemo(props: { values: ProfilePickerValues }) {
  const said = signal("")
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ padding: "2rem 1rem", borderRadius: "1rem", background: "var(--m-surface-2, var(--m-surface))" }}>
        <ProfilePicker profiles={PROFILES} size={v.size as "lg"} manageButton={v.manageButton} onAdd={v.add ? () => said.set("Profil ekle") : undefined} kidsTag={v.kidsTag} kidsRing={v.kidsRing}
          lockMark={v.lockMark} heading={v.heading ? undefined : false} verifyPin={(_p, code) => code === "1234"} onPick={(p) => said.set(`Merhaba ${p.name}!`)} onEdit={(p) => said.set(`Düzenle: ${p.name}`)}
          motion={v.motion === "none" ? false : (v.motion as "pop")} />
      </div>
    }}
    <span>{said}</span>
  </div>
}
