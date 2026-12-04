// Showcase stage for MergeResolver: two people edited the same event invitation. One change merged by itself (the
// address), two conflict (the time and the menu). Settle them with the buttons or o / t / b; the merged text shows
// beside the resolver as you go, and "Baştan" opens every conflict again. Every option of playground.ts applies.
import { MergeResolver, type Resolution } from "march/components/office/merge-resolver"
import { Button } from "march/components/actions/button"
import { CodeView } from "march/components/typography/code-view"
import { rotateCcw } from "march/icons"

type Values = { showBase: boolean; words: boolean; choices: string; toolbar: boolean; minimap: boolean; readonly: boolean; output: boolean; motion: string }

const BASE = `# Bahar buluşması
Tarih: 18 Nisan Cumartesi
Saat: 14:00
Yer: Moda Sahnesi, Kadıköy
Adres: Caferağa Mah. 1

## Menü
- Limonata
- Poğaça

Katılım için yanıtlayın.
`
const OURS = `# Bahar buluşması
Tarih: 18 Nisan Cumartesi
Saat: 15:30
Yer: Moda Sahnesi, Kadıköy
Adres: Caferağa Mah. 1

## Menü
- Limonata
- Poğaça
- Zeytinyağlı sarma

Katılım için yanıtlayın.
`
const THEIRS = `# Bahar buluşması
Tarih: 18 Nisan Cumartesi
Saat: 16:00
Yer: Moda Sahnesi, Kadıköy
Adres: Caferağa Mah. Moda Cad. No: 12

## Menü
- Limonata
- Simit ve peynir

Katılım için 15 Nisan'a kadar yanıtlayın.
`

const motionOf = (m: string) => (m === "off" ? false : m === "soft" ? { duration: 560, easing: "out" } : true)

export default function MergeResolverDemo(props: { values: Values }) {
  const v = props.values
  let $merged = ""
  let $picks: (Resolution | null)[] = []
  return <div class={() => (v.output ? "sc-ed-split" : "sc-ed-one")}>
    <div class="sc-office">
      <div class="sc-office-bar">
        <Button size="sm" variant="ghost" icon={rotateCcw} on:click={() => { $picks = [] }}>Baştan</Button>
        <span class="sc-office-note">Ayşe ve Mert aynı daveti düzenledi</span>
      </div>
      <MergeResolver base={BASE} ours={OURS} theirs={THEIRS} lang="md" bind:value={$merged} bind:picks={$picks}
        labels={{ ours: "Ayşe", theirs: "Mert", useOurs: "Ayşe'ninki", useTheirs: "Mert'inki" }}
        showBase={v.showBase} words={v.words} choices={v.choices === "basic" ? ["ours", "theirs"] : undefined}
        toolbar={v.toolbar} minimap={v.minimap} readonly={v.readonly} motion={motionOf(v.motion)} height="440px" />
    </div>
    {() => (v.output ? <CodeView code={$merged} lang="md" label="Birleşik metin" /> : null)}
  </div>
}
