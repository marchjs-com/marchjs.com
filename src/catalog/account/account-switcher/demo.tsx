// Showcase stage for AccountSwitcher: a small app sidebar with the switcher at the top. Open it, move with the arrows
// or type a letter, press Enter: the row spins for a moment (the onSwitch hook is a short promise), then the trigger
// shows the new account / workspace. The options make it a rail (compact), force the search, make switching fail,
// turn the add / create / sign-out hooks on or off and pick how the trigger shows a finished switch.
import { AccountSwitcher } from "march/components/account/account-switcher"

export const code = `<AccountSwitcher accounts={accounts} bind:value={$where}
  onSwitch={(to) => api.switchTo(to)} onAddAccount={addAccount} onSignOut={(a) => api.signOut(a.id)} />`

type V = { compact: boolean; search: string; motion: string; fail: boolean; hooks: boolean; create: boolean }

const ACCOUNTS = [
  { id: "elif", name: "Elif Yıldız", email: "elif@lale.studio", workspaces: [
    { id: "lale", name: "Lale Stüdyo", plan: "Pro", planTone: "success", unread: 4 },
    { id: "kitap", name: "Kitap Kulübü", plan: "Ücretsiz" },
  ] },
  { id: "elif-is", name: "Elif Yıldız", email: "elif.yildiz@anadolu-lojistik.com", workspaces: [
    { id: "anadolu", name: "Anadolu Lojistik", plan: "Kurumsal", planTone: "info", unread: 12 },
    { id: "depo", name: "Depo Operasyon", plan: "Kurumsal", planTone: "info" },
    { id: "ik", name: "İnsan Kaynakları", plan: "Kurumsal", planTone: "info", unread: 1 },
  ] },
  { id: "mert", name: "Mert Aksoy", email: "mert@ornek.com" },
]

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function AccountSwitcherDemo(props: { values: V }) {
  let $where: { account: string; workspace?: string | null } = { account: "elif", workspace: "lale" }
  let $last = ""
  return <div sx={{ flex: ["row", "wrap"], gap: 3 }} style={{ minHeight: "22rem" }}>
    {() => {
      const v = props.values
      return <aside sx={{ flex: "col", gap: 2, p: 2 }}
        style={{ width: v.compact ? "4rem" : "16rem", borderRadius: "12px", background: "var(--m-surface-2)", transition: "width var(--m-dur) var(--m-ease)" }}>
        <AccountSwitcher accounts={ACCOUNTS} bind:value={$where}
          compact={v.compact} search={v.search === "always" ? true : v.search === "never" ? false : 7} motion={v.motion as "pop"}
          onSwitch={async (to: { account: string; workspace?: string | null }) => {
            await wait(700)
            if (v.fail) throw new Error("Oturumun süresi doldu, yeniden giriş yapın.")
            $last = `Geçildi: ${to.workspace || to.account}`
          }}
          onAddAccount={v.hooks ? async () => { await wait(500); $last = "Hesap ekleme açıldı" } : undefined}
          onSignOut={v.hooks ? async (a: { name: string; email?: string }) => { await wait(500); $last = `Çıkış: ${a.email}` } : undefined}
          onSignOutAll={v.hooks ? async () => { await wait(500); $last = "Tüm hesaplardan çıkıldı" } : undefined}
          onCreateWorkspace={v.create ? async (a: { name: string }) => { await wait(500); $last = `Yeni çalışma alanı: ${a.name}` } : undefined} />
      </aside>
    }}
    <div sx={{ flex: "col", gap: 2 }} style={{ flex: "1" }}>
      <span class="sc-strip-label" aria-live="polite">{() => $last || "Hesap düğmesine tıklayın ya da odaklanıp ↓ basın"}</span>
      <p sx={{ text: "sm", color: "muted" }}>{() => `Şu an: ${$where.account} · ${$where.workspace || "—"}`}</p>
    </div>
  </div>
}
