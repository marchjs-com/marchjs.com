// Showcase stage for Spreadsheet: a household budget with formulas (sums, a share in percent, a currency total). "Ay
// ekle" writes a new month through the sheet's api: the totals recalculate and tick. "Birlikte" puts two sheets on one
// march/collab room inside the page (a delay like a real network): edit one, the other follows, each sees the other's
// selection. Every option of playground.ts applies.
import { Spreadsheet, type SheetCells, type SpreadsheetApi } from "march/components/office/spreadsheet"
import { Button } from "march/components/actions/button"
import { createCollab, memoryRoom } from "march/collab"
import { plus } from "march/icons"

type Values = { together: boolean; formulaBar: boolean; toolbar: string; statusBar: boolean; frozen: boolean; currency: string; readonly: boolean; motion: string }

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"]
const START: SheetCells = {
  A1: { v: "Gider", s: { b: true } }, B1: { v: "Ocak", s: { b: true, align: "end" } }, C1: { v: "Şubat", s: { b: true, align: "end" } },
  F1: { v: "Toplam", s: { b: true, align: "end" } }, G1: { v: "Pay", s: { b: true, align: "end" } },
  A2: { v: "Kira" }, B2: { v: 18000 }, C2: { v: 18000 },
  A3: { v: "Market" }, B3: { v: 6400 }, C3: { v: 7150 },
  A4: { v: "Ulaşım" }, B4: { v: 2100 }, C4: { v: 1950 },
  A5: { v: "Faturalar" }, B5: { v: 3250 }, C5: { v: 2980 },
  A6: { v: "Toplam", s: { b: true } }, B6: { f: "SUM(B2:B5)", s: { b: true } }, C6: { f: "SUM(C2:C5)", s: { b: true } },
}
// the total and share columns are formulas: F = the months' sum, G = its share of everything
for (let r = 2; r <= 6; r++) {
  START[`F${r}`] = { f: `SUM(B${r}:E${r})`, s: { fmt: "currency", b: r === 6, ...(r === 6 ? { fill: "primary-soft" } : {}) } }
  START[`G${r}`] = { f: `F${r}/F$6`, s: { fmt: "percent", dec: 1 } }
}

const motionOf = (m: string) => (m === "off" ? false : m === "soft" ? { duration: 700, easing: "out" } : true)

export default function SpreadsheetDemo(props: { values: Values }) {
  const v = props.values
  const room = memoryRoom({ latency: 160 })
  const ada = createCollab({ base: { cells: {} }, transport: room.join(), name: "Ada", color: "brand-blue" })
  const can = createCollab({ base: { cells: {} }, transport: room.join(), name: "Can", color: "brand-orange" })
  let api: SpreadsheetApi | null = null
  let $month = 2
  // a new month: random but believable amounts, written as one undo step
  const addMonth = () => {
    if (!api || $month >= 4) return
    const col = "BCDE"[$month]!
    const jitter = (n: number) => Math.round(n * (0.9 + Math.random() * 0.25) / 10) * 10
    api.set({ [`${col}1`]: MONTHS[$month]!, [`${col}2`]: 18000, [`${col}3`]: jitter(6800), [`${col}4`]: jitter(2000), [`${col}5`]: jitter(3100), [`${col}6`]: `=SUM(${col}2:${col}5)` }, "Ay ekle")
    $month = $month + 1
  }
  const sheet = (collab: typeof ada | null, first: boolean) => (
    <Spreadsheet cells={first ? START : undefined} collab={collab ?? undefined} rows={24} cols={8} height={v.together ? 300 : 360}
      formulaBar={v.formulaBar} toolbar={v.toolbar === "none" ? false : v.toolbar === "basic" ? ["history", "style"] : true}
      statusBar={v.statusBar} frozenRows={v.frozen ? 1 : 0} currency={v.currency} readonly={v.readonly} motion={motionOf(v.motion)}
      columnWidth={{ A: 128, B: 104, C: 104, D: 104, E: 104, F: 128, G: 84 }}
      api={first ? (a: SpreadsheetApi) => { api = a } : undefined} />
  )
  return <div class="sc-office">
    <div class="sc-office-bar">
      <Button size="sm" icon={plus} disabled={() => $month >= 4 || v.readonly} on:click={addMonth}>Ay ekle</Button>
    </div>
    {() => (v.together
      ? <div class="sc-ss-two">{sheet(ada, true)}{sheet(can, false)}</div>
      : sheet(null, true))}
  </div>
}
