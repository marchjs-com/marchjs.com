// Showcase stage for CharCounter: writing a post. The first counter takes every option (variant, max, count, warnAt,
// announce, motion); it counts graphemes by default, so 👍🏽 or 👨‍👩‍👧 count once — try pasting them. The second one
// wraps a short "bio" field (wrap mode) and counts words.
import { CharCounter } from "march/components/entry/char-counter"
import { Textarea, TextInput } from "march/forms"

export const code = `<Textarea bind:value={$post} />
<CharCounter value={() => $post} max={280} variant="ring" />
<CharCounter max={30} count="words"><TextInput bind:value={$bio} /></CharCounter>`

type V = { variant: string; max: number; count: string; warnAt: number; announce: boolean; motion: string }
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Variant = "text" | "ring"
type Count = "graphemes" | "words" | "bytes"

export default function CharCounterDemo(props: { values: V }) {
  let $post = "Kapadokya'da sabah 5'te balonlar 🎈🎈 havalandı. Gökyüzü pembe, rüzgâr sakin 👍🏽"
  let $level = "ok"
  return <div sx={{ flex: "col", gap: 4 }} style={{ maxWidth: "34rem" }}>
    <div sx={{ flex: "col", gap: 1 }}>
      <Textarea value={$post} onChange={(x: string) => { $post = x }} rows={3} aria-label="Gönderi" />
      <div sx={{ flex: "row", gap: 2 }} style={{ alignItems: "center", justifyContent: "space-between" }}>
        <span sx={{ text: "sm", color: "muted" }}>{() => ($level === "over" ? "Sınırı aştınız: gönderilemez" : $level === "warn" ? "Sınıra yaklaştınız" : "Yazmaya devam edin")}</span>
        {() => {
          const v = props.values
          return <CharCounter value={() => $post} max={v.max} variant={v.variant as Variant} count={v.count as Count} warnAt={v.warnAt}
            announce={v.announce} motion={v.motion === "none" ? false : "pulse"} onLevelChange={(l: string) => { $level = l }} />
        }}
      </div>
    </div>
    <CharCounter max={12} count="words">
      <TextInput aria-label="Kısa tanıtım" placeholder="Kendinizi en fazla 12 sözcükle anlatın" />
    </CharCounter>
  </div>
}
