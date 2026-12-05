// Showcase stage for AgeGate: a small wine shop behind an age check. Enter a date of birth (or answer yes / no): old
// enough opens the shop, too young shows the blocked card with its exit. The options change the mode, the age limit,
// remembering the pass (this tab only here; "Baştan" forgets it), the retry, handing the date to the app and the
// motion; the strip says what the hooks received.
import { AgeGate } from "march/components/account/age-gate"
import { Button } from "march/components/actions/button"
import { storage } from "march/managers/storage"

export const code = `<AgeGate minAge={18} remember rememberFor="30d" onExit={() => history.back()}>
  <WineShop />
</AgeGate>`

type V = { mode: string; minAge: number; remember: boolean; retry: boolean; keepBirthDate: boolean; motion: string }

const KEY = "demo-age-gate"
const WINES = [["Öküzgözü 2021", "Elazığ · 640 ₺"], ["Narince 2023", "Tokat · 520 ₺"], ["Kalecik Karası 2020", "Ankara · 710 ₺"]]

export default function AgeGateDemo(props: { values: V }) {
  let $last = ""
  let $round = 0
  return <div class="sc-col" sx={{ gap: 2 }}>
    <div class="sc-row" sx={{ gap: 2 }}>
      <span class="sc-strip-label" aria-live="polite" sx={{ flex: "grow" }}>{() => $last || "Doğum tarihini gir; 18 yaşından küçük bir tarih de dene"}</span>
      <Button size="sm" variant="ghost" on:click={() => { storage().session.removeSync(KEY); $last = ""; $round++ }}>Baştan</Button>
    </div>
    {() => {
      const v = props.values
      void $round
      return <div style={{ minHeight: "22rem", borderRadius: "12px", background: "var(--m-surface-2)" }}>
        <AgeGate mode={v.mode as "fields"} minAge={v.minAge} remember={v.remember ? "session" : false} storageKey={KEY} retry={v.retry} keepBirthDate={v.keepBirthDate}
          motion={v.motion as "rise"}
          onPass={(r) => { $last = `Geçti · yaş: ${r.age ?? "sorulmadı"}${r.birthDate ? ` · doğum: ${r.birthDate}` : " · tarih uygulamaya verilmedi"}` }}
          onBlock={(r) => { $last = `Engellendi · yaş: ${r.age ?? "—"}` }}
          onExit={() => { $last = "Çıkış: ana sayfaya dönülecekti" }}>
          <div sx={{ p: 4, gap: 2 }} style={{ display: "grid" }}>
            <strong>Bağbozumu Şarap Evi</strong>
            {WINES.map(([name, info]) => <div sx={{ p: 2 }} style={{ display: "flex", justifyContent: "space-between", borderRadius: "10px", background: "var(--m-surface)" }}>
              <span>{name}</span><span sx={{ color: "muted" }}>{info}</span>
            </div>)}
          </div>
        </AgeGate>
      </div>
    }}
  </div>
}
