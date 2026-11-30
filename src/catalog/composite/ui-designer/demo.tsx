// Showcase stage for UiDesigner: a small page file designed live. The canvas is the page itself, built in this tab
// by MarchIDE's builder (esbuild-wasm + the March compiler, with source marks) and drawn in a preview frame; every
// palette drop, drag, inspector change or in-place text edit rewrites the file shown under it (in MarchIDE the same
// file is open in the code editor, and typing there updates the design). Options (playground.ts) switch the starting
// file, the side panels, devices and motion.
import { signal, effect, untrack, onCleanup } from "march"
import { CodeView } from "march/ui"
import { UiDesigner, createDesigner, propsFromTable, type PaletteItem } from "march/designer"
import { createBuilder } from "../../../playground/build.ts"
import { createPreviewHost } from "../../../playground/preview-host.tsx"

export const code = `const d = createDesigner({ file: { path: "App.tsx", text: () => $code, set: (t) => $code = t }, palette, props })
<UiDesigner designer={d} content={previewFrame} categories={{ layout: "Yerleşim", actions: "Eylemler" }} />`

const FILES: Record<string, string> = {
  landing: `import { Button, Stack, Badge } from "march/ui";

// A small landing page: drag components from the palette, double click a text to edit it.
export default function App() {
  return <Stack gap="lg" class="demo-page">
    <Badge>Yeni</Badge>
    <h1>Yakınındaki insanlarla buluş</h1>
    <p>Etkinlikler, sohbet ve topluluklar tek yerde.</p>
    <Stack direction="row" gap="sm">
      <Button>Hemen katıl</Button>
      <Button variant="secondary">Daha fazla</Button>
    </Stack>
  </Stack>;
}
`,
  form: `import { Button, Stack, TextInput, Toggle } from "march/ui";

export default function App() {
  return <Stack gap="md" class="demo-page">
    <h2>Hesap</h2>
    <TextInput label="Ad" />
    <TextInput label="E-posta" />
    <Toggle label="Haber bülteni" />
    <Button>Kaydet</Button>
  </Stack>;
}
`,
  empty: `export default function App() {
  return <div class="demo-page">
  </div>;
}
`,
}
const PALETTE: PaletteItem[] = [
  { name: "Stack", title: "Yığın", category: "layout", from: "march/ui", container: true, code: `<Stack gap="md">\n</Stack>` },
  { name: "Card", title: "Kart", category: "layout", from: "march/ui", container: true, code: "<Card>\n  İçerik\n</Card>" },
  { name: "Button", title: "Düğme", category: "actions", from: "march/ui", code: "<Button>Düğme</Button>" },
  { name: "Chip", title: "Çip", category: "actions", from: "march/ui", code: "<Chip>Etiket</Chip>" },
  { name: "TextInput", title: "Metin alanı", category: "forms", from: "march/ui", code: `<TextInput label="Ad" />` },
  { name: "Toggle", title: "Anahtar", category: "forms", from: "march/ui", code: `<Toggle label="Açık" />` },
  { name: "Badge", title: "Rozet", category: "data", from: "march/ui", code: "<Badge>Yeni</Badge>" },
  { name: "Alert", title: "Uyarı", category: "feedback", from: "march/ui", code: `<Alert tone="info" title="Bilgi">Açıklama</Alert>` },
  { name: "Hero", title: "Karşılama", category: "landing", from: "march/landing", section: true, code: `<Hero title="Bugün başla" lead="Ürününü bir cümleyle anlat." actions={[{ label: "Hemen dene" }]} />` },
]
const PROPS: Record<string, string[][]> = {
  Button: [["`variant`", "`primary` `secondary` `ghost` `danger`", "`primary`", "look"], ["`size`", "`sm` `md` `lg`", "`md`", ""], ["`disabled`", "boolean", "`false`", ""], ["`loading`", "boolean", "`false`", ""], ["`onClick`", "`(e) => void`", "—", ""]],
  Stack: [["`gap`", "`xs` `sm` `md` `lg` `xl`", "`md`", "space between"], ["`direction`", "`column` `row`", "`column`", ""], ["`align`", "`start` `center` `end` `stretch`", "—", ""], ["`wrap`", "boolean", "`false`", ""]],
  Badge: [["`tone`", "`neutral` `primary` `success` `warning` `danger`", "`neutral`", ""], ["`size`", "`xs` `md`", "`md`", ""]],
  TextInput: [["`label`", "string", "—", "the field's name"], ["`placeholder`", "string", "—", ""], ["`required`", "boolean", "`false`", ""], ["`disabled`", "boolean", "`false`", ""]],
  Toggle: [["`label`", "string", "—", ""], ["`disabled`", "boolean", "`false`", ""]],
  Alert: [["`tone`", "`info` `success` `warning` `danger`", "`info`", ""], ["`title`", "string", "—", ""]],
}
const CATEGORIES = { layout: "Yerleşim", actions: "Eylemler", forms: "Formlar", data: "Veri", feedback: "Geri bildirim", landing: "Web siteleri" }

export default function UiDesignerDemo(props: { values: { file: string; side: boolean; inspector: boolean; devices: boolean; motion: boolean } }) {
  const text = signal(FILES[untrack(() => props.values.file)] ?? FILES.landing!)
  effect(() => { const f = props.values.file; untrack(() => text.set(FILES[f] ?? FILES.landing!)) })
  const d = createDesigner({ file: { path: "App.tsx", text, set: (t) => text.set(t) }, palette: PALETTE, props: (n) => propsFromTable(PROPS[n] ?? []) })
  // the canvas: the page built from the file (with source marks) and drawn in a preview frame
  const builder = createBuilder(() => {})
  const host = createPreviewHost({ title: "Tasarım tuvali", idle: 0, onReload: () => void draw() })
  let last = ""
  const draw = async (): Promise<void> => {
    if (!last) return
    const r = await host.runtime(), root = host.root()
    if (root) await r.runApp(last, root).catch(() => {})
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    const src = text()
    clearTimeout(timer)
    timer = setTimeout(() => void builder.build({ "App.tsx": src }, "App.tsx").then((b) => { if (b?.ok) { last = b.code; void draw() } }), 200)
  })
  onCleanup(() => { clearTimeout(timer); host.dispose() })
  const box = <div class="sc-uid-frame" ref={(el: HTMLElement) => host.attach(el)} /> as HTMLElement
  return <div class="sc-uid-demo">
    <div class="sc-uid-stage">
      {() => <UiDesigner designer={d} content={box} categories={CATEGORIES} side={props.values.side} inspector={props.values.inspector}
        devices={props.values.devices ? undefined : false} motion={props.values.motion} />}
    </div>
    <CodeView code={() => text()} lang="tsx" label="App.tsx: tasarımın yazdığı kod" />
  </div>
}
