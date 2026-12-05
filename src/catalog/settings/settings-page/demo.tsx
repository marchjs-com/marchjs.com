// Showcase stage for SettingsPage: the settings of a messaging app. Search ("gece", "ses", "şifre"), jump between
// sections from the nav (it follows the scroll), change a few things (changed rows and their section get a dot, a
// reset button appears beside each changed setting) and try the deep links under the stage: they scroll to a setting,
// flash it and put the focus in it. The options switch the nav's look, the search, reset buttons, change marks, Undo,
// the flash, and pair the page with an UnsavedChangesBar.
import { SettingsPage, type SettingsSection, type SettingsPageApi } from "march/components/settings/settings-page"
import { UnsavedChangesBar } from "march/components/settings/unsaved-changes-bar"
import { Button } from "march/components/actions/button"

export const code = `<SettingsPage sections={sections} bind:value={$settings} focus={params.setting} />`

type V = { nav: string; search: boolean; resetButtons: boolean; changeMarks: boolean; undo: boolean; motion: string; bar: boolean }

const SECTIONS: SettingsSection[] = [
  { id: "look", title: "Görünüm", icon: "lucide:palette", description: "Uygulamanın nasıl göründüğü", rows: [
    { key: "theme", label: "Tema", description: "Açık, koyu ya da sistemin teması", kind: "choice", keywords: "gece karanlık mod",
      options: [{ value: "light", label: "Açık" }, { value: "dark", label: "Koyu" }, { value: "system", label: "Sistem" }], default: "system" },
    { key: "fontSize", label: "Yazı boyutu", kind: "number", min: 12, max: 22, unit: "px", default: 15, keywords: "font büyüklük" },
    { key: "compact", label: "Sıkışık liste", description: "Sohbet listesinde daha çok satır", default: false },
  ] },
  { id: "alerts", title: "Bildirimler", icon: "lucide:bell", rows: [
    { key: "push", label: "Anlık bildirimler", description: "Yeni mesaj geldiğinde", default: true },
    { key: "sound", label: "Bildirim sesi", kind: "select", options: [{ value: "pop", label: "Pıt" }, { value: "chime", label: "Çan" }, { value: "none", label: "Sessiz" }], default: "pop",
      keywords: "ses zil", hidden: (v) => v.push === false },
    { key: "quietFrom", label: "Sessiz saatler başlangıcı", description: "Bu saatten sonra bildirim gelmez", kind: "select", options: ["21:00", "22:00", "23:00", "00:00"], default: "23:00", keywords: "gece rahatsız etme" },
  ] },
  { id: "privacy", title: "Gizlilik", icon: "lucide:shield", rows: [
    { key: "lastSeen", label: "Son görülme", kind: "choice", options: [{ value: "all", label: "Herkes" }, { value: "contacts", label: "Kişilerim" }, { value: "nobody", label: "Kimse" }], default: "contacts" },
    { key: "readReceipts", label: "Okundu bilgisi", description: "Kapatınca başkalarınınkini de göremezsin", default: true },
    { key: "twoStep", label: "İki adımlı doğrulama", description: "Girişte telefonuna kod gelir", default: false, keywords: "şifre güvenlik 2fa" },
  ] },
  { id: "account", title: "Hesap", icon: "lucide:user", rows: [
    { key: "displayName", label: "Görünen ad", placeholder: "Adın", default: "Deniz Yıldız" },
    { key: "status", label: "Durum mesajı", placeholder: "Ne yapıyorsun?", default: "", keywords: "hakkımda" },
  ] },
]

const LINKS = [{ key: "theme", label: "Tema" }, { key: "quietFrom", label: "Sessiz saatler" }, { key: "twoStep", label: "İki adımlı doğrulama" }]

export default function SettingsPageDemo(props: { values: V }) {
  let $settings: Record<string, unknown> = { theme: "dark", fontSize: 16 }
  let $saved: Record<string, unknown> = { theme: "dark", fontSize: 16 }
  let $note = ""
  let page: SettingsPageApi | undefined
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $note || "Arayın, bir ayarı değiştirin ya da aşağıdaki bağlantılarla bir ayara atlayın"}</span>
    {() => {
      const v = props.values
      // a function child: drawn by the page after it handed us its api, so `page` is set when the count is first read
      const bar = v.bar ? () => <UnsavedChangesBar count={() => page?.changes().length ?? 0} name="Ayarlar" savedFor={1200}
        onSave={() => new Promise<void>((ok) => setTimeout(() => { $saved = { ...$settings }; $note = "Ayarlar kaydedildi"; ok() }, 700))}
        onDiscard={() => { $settings = { ...$saved }; $note = "Değişiklikler geri alındı" }} /> : null
      return <SettingsPage sections={SECTIONS} bind:value={$settings} saved={() => $saved} height="26rem"
        nav={v.nav as "auto"} search={v.search} resetButtons={v.resetButtons} changeMarks={v.changeMarks} undo={v.undo}
        motion={v.motion as "flash"} api={(a: SettingsPageApi) => { page = a }} footer={bar}
        onSearch={(q: string) => { if (q) $note = `Aranıyor: “${q}”` }} />
    }}
    <div sx={{ flex: "row", gap: 1 }} style={{ flexWrap: "wrap" }}>
      {LINKS.map((l) => <Button size="sm" variant="ghost" onClick={() => { page?.focus(l.key); $note = `Derin bağlantı: ${l.label}` }}>{`→ ${l.label}`}</Button>)}
    </div>
  </div>
}
