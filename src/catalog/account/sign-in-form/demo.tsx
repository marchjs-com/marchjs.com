// Showcase stage for SignInForm: a sign-in card on its own page. The hooks are pretend (a short wait, then success or
// an error): "parola123" signs in, any other password is wrong, so the error Alert and the focused field show. The
// options switch the providers, the e-mail link, remember me / forgot password, Caps Lock warning, the frame, the logo
// and the motion; the strip says what the last hook got.
import { SignInForm } from "march/components/account/sign-in-form"

export const code = `<SignInForm onSubmit={(v) => auth.signIn(v)} providers={providers} onProvider={(id) => auth.oauth(id)}
  onMagicLink={(email) => auth.sendLink(email)} forgotHref="/parola" signUpHref="/kayit" />`

type V = { providers: boolean; magic: boolean; extras: boolean; caps: boolean; plain: boolean; logo: boolean; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const PROVIDERS = [{ id: "github", label: "GitHub", icon: "simple-icons:github" }, { id: "google", label: "Google", icon: "simple-icons:google" }]

export default function SignInFormDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "İpucu: parola “parola123” ise giriş olur, değilse hata görürsünüz"}</span>
    {() => {
      const v = props.values
      const parts = ["signUp", ...(v.extras ? ["remember", "forgot"] : []), ...(v.providers ? ["providers"] : []), ...(v.magic ? ["magic"] : []), ...(v.caps ? ["capsLock"] : [])]
      return <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
        <SignInForm parts={parts as never} plain={v.plain} motion={v.motion as "subtle"}
          logo={v.logo ? <span sx={{ text: "2xl" }}>🌙</span> : undefined}
          providers={PROVIDERS} onProvider={async (id: string) => { await wait(700); $last = `onProvider("${id}")` }}
          onSubmit={async (x: { email: string; password: string; remember: boolean }) => {
            await wait(800)
            if (x.password !== "parola123") throw new Error("E-posta ya da parola yanlış")
            $last = `Giriş yapıldı: ${x.email}${x.remember ? " (hatırlanacak)" : ""}`
          }}
          onMagicLink={async (email: string) => { await wait(600); $last = `Bağlantı gönderildi: ${email}` }}
          onForgot={(email: string) => { $last = `onForgot("${email}")` }} onSignUp={() => { $last = "onSignUp()" }} />
      </div>
    }}
  </div>
}
