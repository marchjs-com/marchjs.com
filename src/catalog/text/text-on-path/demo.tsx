// Showcase stage for TextOnPath: a coffee shop's badge and a campaign line. The options change the shape, how much it
// bends, the movement, the repeat and the guide line; the text field writes the text.
import { TextOnPath } from "march/components/text/text-on-path";

export const code = `<TextOnPath text="Yeni sezon geldi" shape="arc" bend={0.6} />
<TextOnPath text="TAZE • KAVRULMUŞ" shape="circle" repeat={2} animation="spin" fontSize={34} />
<TextOnPath text="Son dakika: kayıtlar açıldı" shape="wave" animation="flow" />`

type V = { text: string; shape: string; bend: number; animation: string; repeat: number; fontSize: number; showPath: boolean; reverse: boolean; motion: boolean }

export default function TextOnPathDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => {
      const v = props.values
      return <div class="sc-row" sx={{ gap: 4 }}>
        <div style={{ flex: "1 1 18rem", maxWidth: v.shape === "circle" ? "16rem" : "34rem", color: "var(--m-accent, var(--m-primary))" }}>
          <TextOnPath text={v.text} shape={v.shape} bend={v.bend / 100} animation={v.animation as "enter"} repeat={v.repeat}
            fontSize={v.fontSize} showPath={v.showPath} reverse={v.reverse} motion={v.motion} />
        </div>
        <p sx={{ text: "sm", color: "muted" }} style={{ maxWidth: "16rem" }}>Metin gerçek SVG metnidir: seçilebilir, her boyutta keskin; ekran okuyucu onu bir kez okur.</p>
      </div>
    }}
  </div>
}
