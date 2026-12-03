// Showcase stage for SpeakerLabel: the label under study with the options, then a short dialogue drawn three ways (a
// caption line, a transcript header, a chat of names): the same name always gets the same color.
import { SpeakerLabel } from "march/components/player/speaker-label"
import { Avatar } from "march/components/social/avatar"
import { speakerColor } from "march/components/player/speaker-label"

export const code = `<SpeakerLabel name="Mert" />
<SpeakerLabel name="Ece" variant="label" lang="tr" />   // [ECE]
<SpeakerLabel name="Ayşe" variant="text" color="brand-pink" />
<Avatar name="Mert" color={speakerColor("Mert")} />   // the same color as the label`

const LINES: [string, string][] = [["Mert", "Kapıyı kim açtı?"], ["Ece", "Rüzgâr, sanırım."], ["İnci", "Ben açtım, hava aldım."]]
type V = { name: string; variant: string; color: string; lang: string }

export default function SpeakerLabelDemo(props: { values: V }) {
  return <div class="sc-col" style={{ gap: "1rem" }}>
    {() => {
      const v = props.values
      return <div style={{ fontSize: "1.5rem" }}>
        <SpeakerLabel name={v.name || "İnci"} variant={v.variant as "chip"} color={(v.color || undefined) as "brand-blue"} lang={v.lang} />
      </div>
    }}
    <div style={{ background: "#0b1322", color: "#fff", padding: "1rem", borderRadius: "12px", display: "grid", gap: ".4rem", fontSize: "1.1rem" }}>
      {LINES.map(([who, text]) => <div><SpeakerLabel name={who} /> {text}</div>)}
    </div>
    <div style={{ display: "grid", gap: ".6rem" }}>
      {LINES.map(([who, text]) => <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
        <Avatar name={who} size="sm" color={speakerColor(who)} /><SpeakerLabel name={who} variant="text" /><span class="m-muted">{text}</span>
      </div>)}
    </div>
  </div>
}
