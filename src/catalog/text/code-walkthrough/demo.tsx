// Showcase stage for CodeWalkthrough: a tour of a small counter component in four steps. The card is not a long
// scrolling page, so the steps follow the arrows and presses on the notes (scroll sync is on in a real article). The
// options change the layout, dimming, line numbers and motion.
import { CodeWalkthrough } from "march/components/text/code-walkthrough";

export const code = `<CodeWalkthrough lang="tsx" code={source} layout="auto" steps={[
  { lines: "1", title: "Import", body: "Bileşen march/ui'den gelir." },
  { lines: "4-5", title: "Durum", body: "$count bir sinyaldir." },
]} />`

const SOURCE = `import { Button } from "march/ui"

export function Counter() {
  // a signal: reading it in JSX binds that text
  let $count = 0
  const double = () => $count * 2
  return <div>
    <Button on:click={() => $count++}>Arttır</Button>
    <p>{$count} · iki katı {double()}</p>
  </div>
}`

const STEPS = [
  { lines: "1", title: "Bileşeni içe aktar", body: "Düğme march/ui'den gelir; sayfa yalnız kullandığı bileşeni indirir." },
  { lines: "4-6", title: "Durum bir sinyal", body: "let $count bir sinyaldir; double ondan türetilir ve yalnız sayı değişince yeniden hesaplanır." },
  { lines: "8", title: "Olay", body: "on:click sinyale yazar; bileşen yeniden çalışmaz, yalnız ona bağlı metin güncellenir." },
  { lines: "9", title: "Görünüm", body: "{$count} yazdığınız yer canlı bir bağdır: sanal DOM yok, doğrudan o metin düğümü değişir." },
]

type V = { code: string; layout: string; dim: boolean; lineNumbers: boolean; motion: boolean }

export default function CodeWalkthroughDemo(props: { values: V }) {
  let $step = 0
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => `Adım ${$step + 1} / ${STEPS.length}`}</span>
    {() => {
      const v = props.values
      return <div style={{ maxHeight: "30rem", overflow: "auto" }}>
        <CodeWalkthrough code={v.code || SOURCE} lang="tsx" steps={STEPS} bind:step={$step} layout={v.layout as "split"}
          dim={v.dim} lineNumbers={v.lineNumbers} scrollSync={false} motion={v.motion} />
      </div>
    }}
  </div>
}
