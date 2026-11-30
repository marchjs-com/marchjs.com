// Flow editor: FlowCanvas (node editor), FlowPalette (drag to add), FlowControls + FlowTimeline (run, pause, step,
// record) and ContextMenu — one live order flow that really runs: values travel along the edges, branches skip, a
// declined card shakes its node, the timeline records every step. JSON in and out through the readable schema.
// Each section is MarchIDE's "example" layout (the preview and the code that draws it); the flow components and
// ContextMenu come from their own entries (march/components/…), so none of them rides along with this page.
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

// the node types and the order flow the examples draw: a file of its own beside each example's component
const NODES_TS = `import { emit, FLOW_SCHEMA, type FlowDoc, type FlowNodeType } from "march/components/composite/flow-canvas"
import { zap, globe, filter, creditCard, mail, hourglass, database, layers, userCheck } from "march/icons"

// a node type: its ports, its fields (drawn inside the node) and run(), which turns the input into the output
let orderNo = 1040

export const types: readonly FlowNodeType[] = [
  {
    type: 'webhook', label: 'Sipariş geldi', description: 'Tetikleyici: yeni sipariş', category: 'Tetikleyiciler', icon: zap, color: 'brand-orange',
    outputs: [{ id: 'out', label: 'sipariş' }],
    fields: [{ key: 'source', label: 'Kaynak', kind: 'select', options: ['web', 'mobil', 'mağaza'], default: 'web' }],
    run: ({ data }) => ({ id: ++orderNo, total: 120 + ((orderNo * 137) % 620), source: data.source }),
  },
  {
    type: 'fetch', label: 'Müşteriyi getir', description: 'HTTP isteği', category: 'Eylemler', icon: globe, color: 'brand-blue',
    inputs: [{ id: 'in', label: 'sipariş' }], outputs: [{ id: 'out', label: 'müşteri' }],
    fields: [{ key: 'url', label: 'Adres', kind: 'text', default: '/api/customers' }],
    run: ({ input }) => ({ ...(input as object), customer: 'HADİ' }),
  },
  {
    // emit() sends the value out of one port only: the other branch is skipped
    type: 'condition', label: 'Tutar kontrolü', description: 'Eşiğe göre iki yol', category: 'Mantık', icon: filter, color: 'brand-purple',
    inputs: [{ id: 'in' }], outputs: [{ id: 'yes', label: 'eşik üstü' }, { id: 'no', label: 'altında' }],
    fields: [{ key: 'limit', label: 'Eşik (₺)', kind: 'number', default: 400, min: 0 }],
    run: ({ input, data }) => ((input as { total: number }).total >= Number(data.limit) ? emit({ yes: input }) : emit({ no: input })),
  },
  {
    // a run that throws: the node shakes, what comes after it is skipped
    type: 'payment', label: 'Ödeme al', description: 'Kart tahsilatı', category: 'Eylemler', icon: creditCard, color: 'brand-green',
    inputs: [{ id: 'in' }], outputs: [{ id: 'out', label: 'makbuz' }],
    fields: [{ key: 'fail', label: 'Kart reddedilsin', kind: 'toggle', default: false }],
    run: ({ input, data }) => { if (data.fail) throw new Error('Kart reddedildi (402)'); return { ...(input as object), paid: true } },
  },
  {
    type: 'review', label: 'Elle onay', description: 'Ekipten onay bekle', category: 'Mantık', icon: userCheck, color: 'brand-gold',
    inputs: [{ id: 'in' }], outputs: [{ id: 'out', label: 'onaylı' }],
    fields: [{ key: 'team', label: 'Ekip', kind: 'select', options: ['Satış', 'Finans'], default: 'Satış' }],
    run: ({ input }) => ({ ...(input as object), approved: true }),
  },
  {
    type: 'merge', label: 'Birleştir', description: 'Yolları tek akışa topla', category: 'Mantık', icon: layers, color: 'brand-purple',
    inputs: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], outputs: [{ id: 'out' }],
    run: ({ inputs }) => inputs.a ?? inputs.b,
  },
  {
    // run may return a promise: the node stays "running" until it settles
    type: 'wait', label: 'Bekle', description: 'Belirli süre beklet', category: 'Mantık', icon: hourglass, color: 'cat-6',
    inputs: [{ id: 'in' }], outputs: [{ id: 'out' }],
    fields: [{ key: 'ms', label: 'Süre (ms)', kind: 'number', default: 500, min: 0, max: 5000 }],
    run: ({ input, data }) => new Promise((r) => setTimeout(() => r(input), Math.min(Number(data.ms) || 0, 1500))),
  },
  {
    type: 'mail', label: 'E-posta gönder', description: 'Müşteriye bildirim', category: 'Eylemler', icon: mail, color: 'brand-blue',
    inputs: [{ id: 'in' }],
    fields: [{ key: 'channel', label: 'Kanal', kind: 'select', options: ['E-posta', 'SMS', 'Bildirim'], default: 'E-posta' }],
    run: ({ input }) => input,
  },
  {
    type: 'log', label: 'Kaydet', description: 'Veritabanına yaz', category: 'Eylemler', icon: database, color: 'cat-3',
    inputs: [{ id: 'in' }],
    fields: [{ key: 'table', label: 'Tablo', kind: 'text', default: 'orders' }],
    run: ({ input }) => input,
  },
]

/** The order flow (schema march.flow/v1): two branches (payment / review) that meet again, a group, a notification and a log. */
export function orderFlow(): FlowDoc {
  return {
    schema: FLOW_SCHEMA, name: 'HADİ sipariş akışı',
    nodes: [
      { id: 'hook', type: 'webhook', x: 0, y: 112 },
      { id: 'customer', type: 'fetch', x: 320, y: 112 },
      { id: 'check', type: 'condition', x: 640, y: 112 },
      { id: 'pay', type: 'payment', x: 960, y: 0 },
      { id: 'review', type: 'review', x: 960, y: 256 },
      { id: 'join', type: 'merge', x: 1280, y: 112 },
      { id: 'mail', type: 'mail', x: 1600, y: 0 },
      { id: 'save', type: 'log', x: 1600, y: 224 },
    ],
    // an edge joins "node.port" to "node.port"
    edges: [
      { id: 'e1', from: 'hook.out', to: 'customer.in' },
      { id: 'e2', from: 'customer.out', to: 'check.in' },
      { id: 'e3', from: 'check.yes', to: 'pay.in' },
      { id: 'e4', from: 'check.no', to: 'review.in' },
      { id: 'e5', from: 'pay.out', to: 'join.a' },
      { id: 'e6', from: 'review.out', to: 'join.b' },
      { id: 'e7', from: 'join.out', to: 'mail.in' },
      { id: 'e8', from: 'join.out', to: 'save.in' },
    ],
    groups: [{ id: 'g1', label: 'Tahsilat', nodes: ['pay', 'review'], color: 'brand-green' }],
  }
}
`

const LIVE_TSX = `import { effect, untrack, onCleanup } from "march"
import { Button, CopyButton, JsonEditor, Stack, Tabs, Toggle } from "march/ui"
import { FlowCanvas, createFlow, validateFlow, type FlowDoc } from "march/components/composite/flow-canvas"
import { FlowPalette } from "march/components/composite/flow-palette"
import { FlowControls, FlowTimeline, createFlowRunner } from "march/components/composite/flow-controls"
import { types, orderFlow } from "./nodes.ts"

export function LiveFlow() {
  // the flow store (nodes, edges, selection, undo) and the runner that plays it
  const flow = createFlow({ types, doc: orderFlow() })
  const runner = createFlowRunner(flow)
  let $loop = false
  // the JSON tab edits the document as a value: the parsed JSON, or the raw text while it cannot be parsed
  let $doc: unknown = flow.toJSON()
  let $msg = ''

  // continuous mode: start again a moment after a run ends
  effect(() => {
    const s = runner.state()
    if (!$loop || (s !== 'done' && s !== 'error')) return
    const id = setTimeout(() => { if (untrack(() => $loop)) void runner.run() }, 1400)
    onCleanup(() => clearTimeout(id))
  })

  // JsonEditor checks the syntax; the flow schema (validateFlow) is its extra check
  const problem = (v: unknown): string | null => validateFlow(v as FlowDoc, types)[0] ?? null
  const refresh = () => { $doc = flow.toJSON(); $msg = '' }
  const apply = () => {
    const doc = $doc
    const bad = typeof doc === 'string' ? 'JSON okunamadı.' : problem(doc)
    if (bad) { $msg = bad; return }
    runner.reset()
    // load() is one undo step
    flow.load(doc as FlowDoc, 'JSON içe aktar')
    flow.view.peek()?.fit()
    $msg = 'İçe aktarıldı. Geri almak için tuvalde Ctrl+Z.'
  }

  return <div class="editor">
    <div class="top">
      <FlowControls runner={runner} flow={flow} />
      <Toggle bind:value={$loop} label="Sürekli çalıştır" />
    </div>
    <div class="main">
      <aside class="aside">
        <Tabs label="Akış araçları" tabs={[
          { id: 'palette', label: 'Palet', content: () => <div class="aside-body"><FlowPalette flow={flow} /></div> },
          { id: 'json', label: 'JSON', content: () => <div class="aside-body">
            <Stack gap={2}>
              <JsonEditor bind:value={$doc} rows={14} validate={problem} class="json" aria-label="Akış JSON" labels={{ valid: 'Geçerli: march.flow/v1' }} />
              <Stack direction="row" gap={2} wrap>
                <Button size="sm" variant="primary" on:click={apply}>İçe aktar</Button>
                <Button size="sm" variant="secondary" on:click={refresh}>Tuvalden al</Button>
                <CopyButton text={() => JSON.stringify(flow.toJSON(), null, 2)} label="Kopyala" />
              </Stack>
              <p class="note" role="status">{() => $msg}</p>
            </Stack>
          </div> },
        ]} />
      </aside>
      <div class="stage"><FlowCanvas flow={flow} snap={16} label="HADİ sipariş akışı" /></div>
    </div>
    <FlowTimeline runner={runner} flow={flow} />
  </div>
}
`
const LIVE_CSS = `.editor { display: grid; gap: var(--m-space-3); min-inline-size: 0; }
.top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--m-space-3); }
.top > .m-flowctl { flex: 1 1 28rem; }
/* the tools on the side, the canvas takes the rest */
.main { display: grid; grid-template-columns: 17rem minmax(0, 1fr); gap: var(--m-space-3); min-inline-size: 0; }
.aside { display: flex; flex-direction: column; min-inline-size: 0; block-size: 32rem; }
.aside-body { block-size: 27rem; overflow: auto; padding-block: var(--m-space-2); padding-inline-end: var(--m-space-1); }
.stage { min-inline-size: 0; block-size: 32rem; }
.stage > .m-flow { block-size: 100%; min-block-size: 0; }
.json { font-family: var(--m-font-mono); font-size: var(--m-text-xs); }
.note { margin: 0; min-block-size: 1.25rem; color: var(--m-muted); font-size: var(--m-text-sm); }
@media (max-width: 760px) {
  .main { grid-template-columns: minmax(0, 1fr); }
  .aside { block-size: auto; order: 2; }
  .aside-body { block-size: 18rem; }
  .stage { block-size: 26rem; }
}
`

const CANVAS_TSX = `import { Segmented, Stack, Toggle } from "march/ui"
import { FlowCanvas, createFlow } from "march/components/composite/flow-canvas"
import { types, orderFlow } from "./nodes.ts"

type Bar = boolean | ('zoom' | 'fit' | 'layout')[]
const BARS: Record<string, Bar> = { all: true, zoom: ['zoom'], none: false }

export function CanvasOptions() {
  const flow = createFlow({ types, doc: orderFlow() })
  let $tool = 'select'
  let $snap = 16
  let $minimap = true
  let $fields = true
  let $bar = 'all'
  let $motion = true
  return <Stack gap={3}>
    <div class="options">
      <Segmented bind:value={$tool} aria-label="Boş alanda sürükle" options={[{ value: 'select', label: 'seçim kutusu' }, { value: 'pan', label: 'kaydır' }]} />
      <Segmented bind:value={$snap} aria-label="Izgaraya yapış" options={[{ value: 0, label: 'kapalı' }, { value: 16, label: '16' }, { value: 32, label: '32' }]} />
      <Segmented bind:value={$bar} aria-label="Yakınlaştırma çubuğu" options={[{ value: 'all', label: 'tümü' }, { value: 'zoom', label: 'yalnız − % +' }, { value: 'none', label: 'yok' }]} />
      <Toggle bind:value={$minimap} label="Mini harita" />
      <Toggle bind:value={$fields} label="Düğüm içi alanlar" />
      <Toggle bind:value={$motion} label="Hareket" />
    </div>
    <div class="stage">
      {() => {
        // motion is read once per drawing: when it changes the canvas is drawn again (the same flow), so the edges
        // draw in once with motion on and are simply there with it off
        const on = $motion
        return <FlowCanvas flow={flow} tool={() => $tool as 'select' | 'pan'} snap={() => $snap} minimap={() => $minimap} fields={() => $fields}
          controls={() => BARS[$bar] ?? true} motion={on} />
      }}
    </div>
    <p class="note">{() => ($motion ? 'Hareket açık: kenarlar çizilerek gelir; görünüm ve otomatik yerleşim kayarak oturur.' : 'Hareket kapalı: kenarlar, görünüm ve otomatik yerleşim anında yerinde.')}</p>
  </Stack>
}
`
const CANVAS_CSS = `.options { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2) var(--m-space-3); }
.stage { min-inline-size: 0; block-size: 24rem; }
.stage > .m-flow { block-size: 100%; min-block-size: 0; }
.note { margin: 0; color: var(--m-muted); font-size: var(--m-text-sm); }
`

const CONTROLS_TSX = `import { Stack, Toggle } from "march/ui"
import { FlowCanvas, createFlow } from "march/components/composite/flow-canvas"
import { FlowControls, createFlowRunner } from "march/components/composite/flow-controls"
import { types } from "./nodes.ts"

export function RunAndRecord() {
  // a small flow: the order, its payment, then a mail and a log; undo: false keeps it out of the undo history
  const flow = createFlow({ types, undo: false, doc: { schema: 'march.flow/v1', nodes: [
    { id: 'hook', type: 'webhook', x: 0, y: 0 }, { id: 'pay', type: 'payment', x: 320, y: 0 },
    { id: 'mail', type: 'mail', x: 640, y: -80 }, { id: 'save', type: 'log', x: 640, y: 120 },
  ], edges: [{ id: 'a', from: 'hook.out', to: 'pay.in' }, { id: 'b', from: 'pay.out', to: 'mail.in' }, { id: 'c', from: 'pay.out', to: 'save.in' }] } })
  // how long a node runs and a value travels (ms at speed 1)
  const runner = createFlowRunner(flow, { nodeMs: 500, travelMs: 480 })
  let $timeline = true
  let $step = true
  let $reset = true
  let $speed = true
  let $status = true
  let $labels = false
  return <Stack gap={3}>
    <div class="options">
      <Toggle bind:value={$timeline} label="Zaman çizelgesi" />
      <Toggle bind:value={$step} label="Adım düğmesi" />
      <Toggle bind:value={$reset} label="Sıfırla düğmesi" />
      <Toggle bind:value={$speed} label="Hız seçimi" />
      <Toggle bind:value={$status} label="Durum, süre ve sayaç" />
      <Toggle bind:value={$labels} label="Kendi metinlerim" />
    </div>
    {() => <FlowControls runner={runner} flow={flow} timeline={() => $timeline} step={() => $step} reset={() => $reset}
      speeds={$speed ? undefined : false} status={() => $status} clock={() => $status} count={() => $status}
      labels={$labels ? { run: 'Başlat', pause: 'Beklet', resume: 'Sürdür', ready: 'Bekliyor', finished: 'Tamamlandı', count: (d: number, n: number) => n + ' adımdan ' + d + ' bitti' } : undefined} />}
    <div class="stage"><FlowCanvas flow={flow} minimap={false} /></div>
  </Stack>
}
`
const CONTROLS_CSS = `.options { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2) var(--m-space-3); }
.stage { min-inline-size: 0; block-size: 20rem; }
.stage > .m-flow { block-size: 100%; min-block-size: 0; }
`

const PALETTE_TSX = `import { Segmented, Stack, Toggle } from "march/ui"
import { FlowCanvas, createFlow } from "march/components/composite/flow-canvas"
import { FlowPalette } from "march/components/composite/flow-palette"
import { types } from "./nodes.ts"

export function DragToAdd() {
  // the canvas starts with the trigger alone: the rest comes from the palette
  const flow = createFlow({ types, doc: { schema: 'march.flow/v1', nodes: [{ id: 'hook', type: 'webhook', x: 0, y: 0 }], edges: [] } })
  let $set = 'all'
  let $search = true
  let $categories = true
  let $card = 'default'
  let $descriptions = true
  let $grip = true
  let $labels = false
  const shown = () => types.filter((t) => $set === 'all' || ($set === 'actions' ? t.category === 'Eylemler' : t.category === 'Mantık'))
  return <Stack gap={3}>
    <div class="options">
      <Segmented bind:value={$set} aria-label="Türler" options={[{ value: 'all', label: 'hepsi' }, { value: 'actions', label: 'yalnız eylemler' }, { value: 'logic', label: 'yalnız mantık' }]} />
      <Segmented bind:value={$card} aria-label="Kart içeriği" options={[{ value: 'default', label: 'hazır' }, { value: 'own', label: 'kendi içeriğim' }]} />
      <Toggle bind:value={$search} label="Arama kutusu" />
      <Toggle bind:value={$categories} label="Kategori başlıkları" />
      <Toggle bind:value={$descriptions} label="Açıklama satırı" />
      <Toggle bind:value={$grip} label="Tutamaç noktaları" />
      <Toggle bind:value={$labels} label="Kendi metinlerim" />
    </div>
    <div class="split">
      {() => <FlowPalette flow={flow} types={shown()} search={$search} categories={$categories} descriptions={$descriptions} grip={$grip}
        renderCard={$card === 'own' ? (ty) => <span><b>{ty.label}</b> · {ty.category}</span> : undefined}
        labels={$labels ? { search: 'Bir adım bul…', empty: 'Böyle bir adım yok.' } : undefined} />}
      <div class="stage"><FlowCanvas flow={flow} minimap={false} fields={false} /></div>
    </div>
  </Stack>
}
`
const PALETTE_CSS = `.options { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2) var(--m-space-3); }
/* the palette beside the canvas it drops onto */
.split { display: grid; grid-template-columns: 14rem minmax(0, 1fr); gap: var(--m-space-3); min-inline-size: 0; }
.stage { min-inline-size: 0; block-size: 22rem; }
.stage > .m-flow { block-size: 100%; min-block-size: 0; }
@media (max-width: 640px) {
  .split { grid-template-columns: minmax(0, 1fr); }
  .split .m-flowpal { max-block-size: 16rem; overflow: auto; }
}
`

const MENU_TSX = `import { Button, Segmented, Stack, TextInput, Toggle, type MenuItem } from "march/ui"
import { ContextMenu } from "march/components/overlays/context-menu"

const FILES = ['Rapor.pdf', 'Bütçe.xlsx', 'Sunum.key']

export function RightClickMenu() {
  let $shortcuts = true
  let $danger = true
  let $label = 'Dosya işlemleri'
  let $cardsOnly = false
  let $area = 'cards'
  let $last = "Bir karta sağ tıklayın ya da odaklayıp Shift+F10'a basın."
  let $cards = [...FILES]

  // the items are built for each opening: target is what was right-clicked (or focused for the keyboard)
  const items = (target: Element): MenuItem[] => {
    const name = target.closest('[data-card]')?.getAttribute('data-card') ?? 'alan'
    const sc = (k: string) => ($shortcuts ? { shortcut: k } : {})
    return [
      { label: 'Aç: ' + name, ...sc('Enter'), onSelect: () => { $last = 'Açıldı: ' + name } },
      { label: 'Kopyala', ...sc('mod+c'), onSelect: () => { $last = 'Kopyalandı: ' + name } },
      { label: 'Yeniden adlandır', ...sc('F2'), onSelect: () => { $last = 'Yeniden adlandır: ' + name } },
      '-',
      { label: 'Sil', ...($danger ? { danger: true } : {}), ...sc('Delete'), onSelect: () => {
        $last = 'Silindi: ' + name
        $cards = $cards.filter((c) => c !== name)
      } },
    ]
  }
  // when: returning false keeps the browser's own menu (here: outside the cards)
  const when = (t: Element) => !$cardsOnly || !!t.closest('[data-card]')

  return <Stack gap={3}>
    <div class="options">
      <Toggle bind:value={$shortcuts} label="Kısayolları göster" />
      <Toggle bind:value={$danger} label="Sil öğesi (tehlikeli)" />
      <Toggle bind:value={$cardsOnly} label="Yalnız kartlarda aç (when)" />
      <Segmented bind:value={$area} aria-label="Alan" options={[{ value: 'cards', label: 'dosya kartları' }, { value: 'text', label: 'metin' }]} />
      <TextInput bind:value={$label} aria-label="Erişilebilir ad" placeholder="Erişilebilir ad" />
    </div>
    <ContextMenu items={items} label={() => $label} when={when}>
      {() => ($area === 'text'
        ? <p class="area" tabindex="0">Bu paragrafa sağ tıklayın ya da odaklayıp Shift+F10'a basın.</p>
        : <Stack direction="row" gap={2} wrap>{() => $cards.map((c) => <Button variant="secondary" data-card={c}>{c}</Button>)}</Stack>)}
    </ContextMenu>
    <p class="note" role="status">{() => $last}</p>
  </Stack>
}
`
const MENU_CSS = `.options { display: flex; flex-wrap: wrap; align-items: center; gap: var(--m-space-2) var(--m-space-3); }
.area { margin: 0; padding: var(--m-space-3); border: 1px dashed var(--m-border); border-radius: var(--m-radius-2); }
.note { margin: 0; min-block-size: 1.25rem; color: var(--m-muted); font-size: var(--m-text-sm); }
`

const KEYS_TSX = `import { Kbd, KeyValue } from "march/ui"
import { FlowCanvas, createFlow } from "march/components/composite/flow-canvas"
import { types, orderFlow } from "./nodes.ts"

const KEYS: [string, string][] = [
  ['Sürükle (boş alan)', 'seçim kutusu · Space ya da orta tuşla kaydır'], ['Ctrl + tekerlek / iki parmak', 'yakınlaştır'],
  ['Ok tuşları', 'seçileni ızgara adımıyla taşı (Shift: 4 adım)'], ['Enter, Enter (port)', 'klavyeyle bağla'],
  ['Ctrl+C · Ctrl+X · Ctrl+V · Ctrl+D', 'kopyala, kes, yapıştır, çoğalt'], ['Ctrl+Z · Ctrl+Shift+Z', 'geri al, yinele'],
  ['Ctrl+G · Ctrl+Shift+G', 'grupla, grubu çöz'], ['Delete', 'sil'], ['+ · − · 0 · Shift+L', 'yakınlaştır, uzaklaştır, sığdır, yerleştir'],
  ['Shift+F10', 'bağlam menüsü'],
]

export function Keyboard() {
  // the canvas beside the list: click it, then try the keys
  const flow = createFlow({ types, doc: orderFlow() })
  return <div class="keys">
    <KeyValue items={KEYS.map(([k, v]) => ({ label: <Kbd>{k}</Kbd>, value: v }))} />
    <div class="stage"><FlowCanvas flow={flow} minimap={false} label="Klavyeyle dene" /></div>
  </div>
}
`
const KEYS_CSS = `.keys { display: grid; grid-template-columns: minmax(0, 22rem) minmax(0, 1fr); gap: var(--m-space-3); align-items: start; }
.stage { min-inline-size: 0; block-size: 26rem; }
.stage > .m-flow { block-size: 100%; min-block-size: 0; }
@media (max-width: 760px) { .keys { grid-template-columns: minmax(0, 1fr); } .stage { block-size: 20rem; } }
`

const NODES = { name: "nodes.ts", code: NODES_TS };

export default function FlowPage() {
  return <Section kicker="Karmaşık bileşenler" title="Akış editörü" lead="Düğüm tabanlı akışlar: sonsuz tuval, portlar ve bezier kenarlar, sürükle-bırak palet, geri alma ve pano, mini harita, otomatik yerleşim, gruplar; akış gerçekten çalışır ve her adımı zaman çizelgesine kaydeder.">
    <CodePanel id="canli-akis" step={1} title="Canlı akış: HADİ sipariş akışı" text={<p>Çalıştır'a basın: sipariş tetikleyiciden geçer, tutara göre ödeme ya da elle onay yoluna ayrılır, iki yol <code>Birleştir</code>'de buluşur. Kenarlarda değerler akar, çalışan düğüm parlar; ödeme düğümünde "Kart reddedilsin" açıkken düğüm sarsılır. <code>createFlow</code> akışı, <code>createFlowRunner</code> çalıştırıcıyı kurar; JSON sekmesi belgeyi <code>validateFlow</code> ile denetleyip <code>flow.load</code> ile tek geri alma adımı olarak içe aktarır.</p>}>
      <div class="cp-tall"><ExampleIde label="Canlı akış" files={[{ name: "LiveFlow.tsx", code: LIVE_TSX }, NODES, { name: "editor.css", code: LIVE_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="flowcanvas" step={2} title="FlowCanvas: seçenekler" text={<p>Boş alanda sürükleme seçim kutusu çizer ya da görünümü kaydırır (<code>tool</code>); ızgara adımı (<code>snap</code>) hem yapışmayı hem noktalı zemini değiştirir. Mini harita, düğüm içi alanlar, yakınlaştırma çubuğu ve hareket ayrı ayrı açılıp kapanır.</p>}>
      <div class="cp-tall"><ExampleIde label="FlowCanvas seçenekleri" files={[{ name: "CanvasOptions.tsx", code: CANVAS_TSX }, NODES, { name: "canvas.css", code: CANVAS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="flowcontrols" step={3} title="FlowControls ve zaman çizelgesi" text={<p>Çalıştır, duraklat, adım adım, sıfırla ve hız; <code>timeline</code> açıkken her düğümün ne zaman başlayıp ne kadar sürdüğü kaydedilir. Ödeme düğümünde "Kart reddedilsin" açıkken düğüm sarsılır, sonrası atlanır ve durum "Hatayla bitti" olur. Düğmeler, durum ve sayaç kapatılabilir, metinleri <code>labels</code> ile değişir.</p>}>
      <div class="cp-tall"><ExampleIde label="FlowControls" files={[{ name: "RunAndRecord.tsx", code: CONTROLS_TSX }, NODES, { name: "controls.css", code: CONTROLS_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="flowpalette" step={4} title="FlowPalette: sürükleyerek ekle" text={<p>Bir kartı tuvale bırakın ya da odaklayıp Enter'a basın: düğüm akışa eklenir. Arama Türkçe harf ve aksan duyarsızdır; türler, kategori başlıkları, açıklama satırı ve tutamaç seçilebilir, kartın içeriği <code>renderCard</code> ile tamamen sizin olur.</p>}>
      <div class="cp-tall"><ExampleIde label="FlowPalette" files={[{ name: "DragToAdd.tsx", code: PALETTE_TSX }, NODES, { name: "palette.css", code: PALETTE_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="contextmenu" step={5} title="ContextMenu: sağ tık menüsü" text={<p>Menu ile aynı öğeler ve klavye; <code>items</code> her açılışta tıklanan hedefe göre kurulur, bu yüzden öğeler karta göre değişir. Shift+F10 ya da Menü tuşu menüyü klavyeden açar; <code>when</code> false dönerse tarayıcının kendi menüsü kalır.</p>}>
      <div class="cp-tall"><ExampleIde label="ContextMenu" files={[{ name: "RightClickMenu.tsx", code: MENU_TSX }, { name: "menu.css", code: MENU_CSS }]} /></div>
    </CodePanel>
    <CodePanel id="klavye" step={6} title="Klavye" text={<p>Tuval tamamen klavyeyle kullanılır; seçim, bağlama, yapıştırma ve yerleşim ekran okuyucuya duyurulur. Tuvale tıklayıp listedeki tuşları deneyin.</p>}>
      <div class="cp-tall"><ExampleIde label="Klavye" files={[{ name: "Keyboard.tsx", code: KEYS_TSX }, NODES, { name: "keys.css", code: KEYS_CSS }]} /></div>
    </CodePanel>
  </Section>
}
