// Showcase stage for RateLimitNotice: a sign-in that allows three wrong passwords. Press "Yanlış parola" three times:
// the notice counts down and holds the button back (disabled, and described by the notice for screen readers); when
// the time is up it clears itself and the button works again. Every option is read: the look, what runs down, the
// tone, how long, whether the button is held, the banner title and the motion.
import { RateLimitNotice } from "march/components/guide/rate-limit-notice"
import { Button } from "march/components/actions/button"
import { Card } from "march/components/data/card"

export const code = `<RateLimitNotice retryAfter={$retry} onReady={() => $retry = null}>
  <Button type="submit">Giriş yap</Button>
</RateLimitNotice>`

type V = { look: string; indicator: string; tone: string; seconds: number; guard: boolean; title: string; motion: string }

export default function RateLimitNoticeDemo(props: { values: V }) {
  let $tries = 0
  let $retry: number | null = null
  let $note = ""
  return <div class="sc-stage">
    <Card title="Giriş yap" style={{ maxWidth: "26rem", marginInline: "auto", width: "100%" }}>
      <div sx={{ flex: "col", gap: 3 }}>
        <span class="sc-strip-label" aria-live="polite">{() => $note || `Kalan deneme: ${3 - $tries}`}</span>
        {() => {
          const v = props.values
          return <RateLimitNotice retryAfter={() => $retry} look={v.look as "inline"} indicator={v.indicator === "none" ? false : (v.indicator as "ring")}
            tone={v.tone as "warn"} guard={v.guard} labels={v.title ? { title: v.title } : undefined}
            motion={v.motion === "off" ? false : "rise"}
            onReady={() => { $retry = null; $tries = 0; $note = "Yeniden deneyebilirsiniz" }}>
            <Button variant="primary" on:click={() => {
              $tries = $tries + 1
              $note = ""
              if ($tries >= 3) $retry = v.seconds
            }}>Yanlış parola</Button>
          </RateLimitNotice>
        }}
      </div>
    </Card>
  </div>
}
