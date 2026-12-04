// Showcase stage for AccessibilityPanel: the panel and a short article beside it. The settings are the real ones of
// this site (the accessibility manager): a larger text, the reading ruler or a colour filter changes the whole page at
// once, and "Tümünü sıfırla" puts everything back. Read aloud uses the browser's own voice. Every option is read.
import { AccessibilityPanel, type AccessibilitySection, type AccessibilityPart } from "march/components/app/accessibility-panel";

export const code = `<AccessibilityPanel />                                       // the button for a top bar
<AccessibilityPanel view="drawer" side="start" />
<AccessibilityPanel view="inline" hide={["speak", "bigCursor"]} sections={["text", "color"]} />`

type V = { view: string; sections: string; preview: boolean; speak: boolean; reset: boolean; side: string; motion: string };

const SECTIONS: Record<string, AccessibilitySection[] | undefined> = {
  all: undefined, text: ["text", "reading"], color: ["color", "motion"],
}

export default function AccessibilityPanelDemo(props: { values: V }) {
  return <div class="sc-stage">
    {() => {
      const v = props.values
      const hide: AccessibilityPart[] = [...(v.preview ? [] : ["preview" as const]), ...(v.speak ? [] : ["speak" as const]), ...(v.reset ? [] : ["reset" as const])]
      return <AccessibilityPanel view={v.view as "inline"} sections={SECTIONS[v.sections]} hide={hide} side={v.side as "end"}
        motion={v.motion === "off" ? false : v.motion === "on" ? true : (v.motion as "fade")} />
    }}
    <article sx={{ flex: "col", gap: 2 }}>
      <strong>Kordon'da sabah</strong>
      <p sx={{ m: 0 }}>İzmir'de güneş Karşıyaka'nın üstünden doğarken Kordon'da bisikletliler, köpeğini gezdirenler ve
        ilk çaylarını içenler aynı çizgide buluşur. Bu yazıyı büyütün, satırlarını açın ya da okuma cetvelini açıp
        satır satır izleyin. <a href="#kordon">Bir bağlantı</a> da var: vurgulu bağlantılarla öne çıkar.</p>
    </article>
  </div>
}
