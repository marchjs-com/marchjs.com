// Showcase stage for HandMark: a teacher's notes on a paragraph. Three marks draw themselves one after another; the
// options change the main mark's kind, colour, shakiness, passes and speed, and Redraw draws it again.
import { HandMark } from "march/components/text/hand-mark";
import { Button } from "march/components/actions/button";

export const code = `<p>March <HandMark kind="circle">hızlı</HandMark>, <HandMark kind="marker">küçük</HandMark> ve
  <HandMark kind="underline" color="brand-blue" delay={400}>erişilebilir</HandMark>.</p>`

type V = { kind: string; color: string; roughness: number; passes: number; duration: number; motion: boolean }

export default function HandMarkDemo(props: { values: V }) {
  let $show = true
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row">
      <Button size="sm" data-audit-try on:click={() => { $show = false; setTimeout(() => { $show = true }, 450) }}>Yeniden çiz</Button>
    </div>
    {() => {
      const v = props.values
      return <p sx={{ text: "lg", p: 4 }} style={{ lineHeight: "2.2", maxWidth: "36rem" }}>
        Ödevin genel olarak <HandMark kind={v.kind as "circle"} color={v.color === "accent" ? undefined : v.color as "danger"} roughness={v.roughness / 100}
          passes={v.passes} duration={v.duration} trigger="manual" show={() => $show} motion={v.motion} label="öğretmenin işareti">çok iyi</HandMark>;
        yalnız ikinci paragrafta <HandMark kind="strike" color="danger" trigger="manual" show={() => $show} delay={v.duration} motion={v.motion}>birçok</HandMark> yerine
        {" "}<HandMark kind="marker" trigger="manual" show={() => $show} delay={v.duration * 1.6} motion={v.motion}>bazı</HandMark> yazmalısın.
      </p>
    }}
  </div>
}
