// Showcase stage for SignUpForm: type a password and watch the rules tick and the meter grow. The hook is pretend: an
// address at "ornek.com" is "taken" (the Alert shows it), any other one creates the account. The options switch the
// confirm field, the meter, the rules (the four ready ones or a stricter own set), the consent links, the providers
// and the motion.
import { SignUpForm } from "march/components/account/sign-up-form"

export const code = `<SignUpForm onSubmit={(v) => auth.signUp(v)} termsHref="/kosullar" privacyHref="/gizlilik"
  providers={providers} onProvider={(id) => auth.oauth(id)} signInHref="/giris" />`

type V = { confirm: boolean; meter: boolean; rules: string; consent: boolean; providers: boolean; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
// a stricter own set: twelve characters, a capital, no spaces
const STRICT = [
  { id: "long", label: "En az 12 karakter", test: (p: string) => [...p].length >= 12 },
  { id: "upper", label: "Bir büyük harf", test: (p: string) => /\p{Lu}/u.test(p) },
  { id: "space", label: "Boşluk yok", test: (p: string) => !/\s/.test(p) },
]

export default function SignUpFormDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Bir parola yazın: kurallar yazarken işaretlenir"}</span>
    {() => {
      const v = props.values
      const parts = ["name", "signIn", ...(v.meter ? ["meter"] : []), ...(v.rules !== "off" ? ["rules"] : []), ...(v.consent ? ["consent"] : []), ...(v.providers ? ["providers"] : [])]
      return <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
        <SignUpForm parts={parts as never} confirm={v.confirm} motion={v.motion as "subtle"} rules={v.rules === "own" ? STRICT : undefined}
          termsHref="#kosullar" onPrivacy={() => { $last = "onPrivacy(): gizlilik metni açılır" }}
          providers={[{ id: "github", label: "GitHub", icon: "simple-icons:github" }]} onProvider={async (id: string) => { await wait(600); $last = `onProvider("${id}")` }}
          onSubmit={async (x: { name: string; email: string }) => {
            await wait(900)
            if (x.email.endsWith("@ornek.com")) throw new Error("Bu e-posta ile zaten bir hesap var")
            $last = `Hesap oluşturuldu: ${x.name} <${x.email}>`
          }}
          onSignIn={() => { $last = "onSignIn()" }} />
      </div>
    }}
  </div>
}
