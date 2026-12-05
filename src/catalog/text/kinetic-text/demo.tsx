// Showcase stage for KineticText: a launch hero whose heading moves in with the chosen effect. A Replay button plays
// the same text again (`play` changes); the options change the effect, the trigger, the loop, the speed and motion.
import { KineticText } from "march/components/text/kinetic-text";
import { Button } from "march/components/actions/button";

export const code = `<KineticText as="h1" text="Hızlı kur, küçük gönder" effect="words" />
<KineticText text="npm gerekmez" effect="scramble" trigger="hover" />
<KineticText text="Merhaba · Hello · مرحبا" loop={2000} />`

type V = { text: string; effect: string; trigger: string; loop: boolean; duration: number; caret: boolean; motion: boolean }

export default function KineticTextDemo(props: { values: V }) {
  let $replay = 0
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row">
      <Button size="sm" data-audit-try on:click={() => { $replay = $replay + 1 }}>Yeniden oynat</Button>
      <span class="sc-strip-label">{() => (props.values.trigger === "hover" ? "Başlığın üstüne gelin" : "Başlık görününce oynar")}</span>
    </div>
    {() => {
      const v = props.values
      return <div sx={{ p: 4 }}>
        <KineticText as="h2" text={v.text} effect={v.effect as "words"} trigger={v.trigger === "manual" ? "manual" : v.trigger as "visible"}
          play={() => $replay} loop={v.loop ? 1800 : false} duration={v.duration}
          caret={v.caret} motion={v.motion} />
        <p sx={{ text: "sm", color: "muted" }}>Ekran okuyucu hareket sürerken de metnin tamamını okur.</p>
      </div>
    }}
  </div>
}
