// Showcase stage for SettingsTransfer: the settings of a music app. Export downloads them as JSON. To import, drop a
// .json file, paste JSON, or press one of the sample buttons (they hand a file's content over through `source`, as an
// app would with a backup from its server): the bad parts are listed, each differing key gets a row with old → new and
// a checkbox, and "Apply selected" changes the settings (the cards above follow). The options change the file name,
// the removed-keys rows, the paste box, unknown keys and the rows' entrance.
import { SettingsTransfer } from "march/components/settings/settings-transfer"
import { Button } from "march/components/actions/button"

export const code = `<SettingsTransfer value={$settings} onApply={(next) => $settings = next} fileName="muzik-ayarlari.json" />`

type V = { fileName: string; removals: boolean; paste: boolean; allowUnknown: boolean; motion: string }

const START = { quality: "high", crossfade: 4, autoplay: true, equalizer: "pop", downloadOnWifi: true, language: "tr" }
const NAMES: Record<string, string> = { quality: "Ses kalitesi", crossfade: "Geçiş (sn)", autoplay: "Otomatik oynat", equalizer: "Ekolayzer", downloadOnWifi: "Yalnız Wi-Fi ile indir", language: "Dil", lyrics: "Şarkı sözleri" }
const SAMPLES = [
  { label: "Eski telefondan", data: { quality: "normal", crossfade: 0, autoplay: true, equalizer: "rock", downloadOnWifi: false } },
  { label: "Hatalı dosya", data: { quality: 320, crossfade: "4", autoplay: true, lyrics: true } },
  { label: "Bozuk JSON", data: "{ \"quality\": \"high\", " },
]

export default function SettingsTransferDemo(props: { values: V }) {
  let $settings: Record<string, unknown> = { ...START }
  let $source: unknown = null
  let $note = ""
  // the same sample twice must still be read again: a trailing space makes it a new value
  let presses = 0
  const source = () => $source as string | null
  const load = (s: { label: string; data: unknown }) => {
    const text = typeof s.data === "string" ? s.data : JSON.stringify(s.data)
    $source = text + " ".repeat(++presses % 2)
    $note = `Örnek: ${s.label}`
  }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $note || "Dışa aktarın ya da bir örnek dosyayı içe aktarıp farkları seçin"}</span>
    <div sx={{ flex: "row", gap: 1 }} style={{ flexWrap: "wrap" }}>
      {() => Object.entries($settings).map(([k, x]) => <span sx={{ text: "sm", radius: 2, p: 1 }} style={{ background: "var(--m-surface-2)" }}>{`${NAMES[k] ?? k}: ${String(x)}`}</span>)}
    </div>
    <div sx={{ flex: "row", gap: 1 }} style={{ flexWrap: "wrap" }}>
      {SAMPLES.map((s) => <Button size="sm" variant="secondary" onClick={() => load(s)}>{s.label}</Button>)}
    </div>
    {() => {
      const v = props.values
      return <SettingsTransfer value={() => $settings} source={source} fileName={v.fileName} removals={v.removals} paste={v.paste}
        allowUnknown={v.allowUnknown} motion={v.motion as "rise"} keyLabel={(k: string) => NAMES[k] ?? k}
        onExport={(_text: string, name: string) => { $note = `İndirildi: ${name}` }}
        onApply={(next: Record<string, unknown>, changes: { key: string }[]) => new Promise<void>((ok) => setTimeout(() => {
          $settings = next; $source = null; $note = `${changes.length} ayar uygulandı`; ok()
        }, 600))} />
    }}
  </div>
}
