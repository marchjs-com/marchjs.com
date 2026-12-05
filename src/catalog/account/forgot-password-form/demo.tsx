// Showcase stage for ForgotPasswordForm: type an address and send; the card turns into "check your inbox" with the
// address and a resend button that counts down. The hook is pretend: an address without "@" never reaches it (the
// form says so), "hata@ornek.com" is refused (the Alert). The options change the cooldown, the mark, the back link,
// the frame and the motion; the strip says what the hooks got.
import { ForgotPasswordForm } from "march/components/account/forgot-password-form"

export const code = `<ForgotPasswordForm onSubmit={({ email }) => auth.sendReset(email)} backHref="/giris" />`

type V = { cooldown: number; mark: boolean; back: boolean; plain: boolean; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function ForgotPasswordFormDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Bir e-posta yazıp gönderin; “hata@ornek.com” hata verir"}</span>
    {() => {
      const v = props.values
      return <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
        <ForgotPasswordForm cooldown={v.cooldown} markIcon={v.mark ? undefined : false} plain={v.plain} motion={v.motion as "subtle"}
          email="ada@ornek.com"
          onSubmit={async ({ email }: { email: string }) => {
            await wait(800)
            if (email === "hata@ornek.com") throw new Error("Çok fazla deneme. Biraz sonra yeniden dene.")
            $last = `onSubmit: ${email}`
          }}
          onResend={async ({ email }: { email: string }) => { await wait(600); $last = `onResend: ${email}` }}
          onStepChange={(s: string) => { $last = `Adım: ${s}` }}
          onBack={v.back ? () => { $last = "onBack(): girişe dönülür" } : undefined} />
      </div>
    }}
  </div>
}
