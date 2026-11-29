// Speed › Comparison: the shared presentation of both test tabs (no measurement here). A sticky settings panel with
// labelled groups, the library and option toggles, live result bars that grow with the motion engine as results come
// in, and the small "live preview" window the apps are drawn in while they are measured.
import { effect, signal, t } from "march"
import { animateEl } from "march/motion"
import { Progress } from "march/ui"
import { Icon, check, crown, alertTriangle, sliders, chevronDown, lock } from "march/icons"
import { LIBS, BASELINE, libById } from "./libs.ts"
import { TIMEOUT } from "./core.ts"

/** The tab whose test is running (null: none): the other tabs stay put (the stage the apps are drawn in must stay in the page). */
export const busy = signal<string | null>(null)

// one theme color per library (category tokens; March gets the brand orange, pure JavaScript the neutral baseline). The
// palette has 8 colors, so the later libraries get mixes of two of them: distinct hues that still follow the theme.
const mix = (a: number, b: number): string => `color-mix(in oklab, var(--m-cat-${a}), var(--m-cat-${b}))`
const COLOR: Record<string, string> = {
  march: "var(--m-cat-1)", react: "var(--m-cat-2)", vue: "var(--m-cat-3)", svelte: "var(--m-cat-4)", solid: "var(--m-cat-5)", preact: "var(--m-cat-6)", lit: "var(--m-cat-7)",
  marko: "var(--m-cat-8)", inferno: mix(1, 5), ivi: mix(2, 8), mithril: mix(3, 6), alpine: mix(2, 4), angular: mix(4, 5),
}
export const libColor = (id: string): string => COLOR[id] ?? "var(--m-faint)"

export const ms = (x: number): string => (Number.isFinite(x) ? (x >= 100 ? x.toFixed(0) : x.toFixed(1)) : "—")
export const kb = (n: number): string => `${(n / 1024).toFixed(1)} KB`
export const p95 = (xs: readonly number[]): number => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.95))]! : NaN }

let seq = 0
const nextId = (p: string): string => `${p}-${++seq}`

/**
 * The three columns of a test tab: the test picker (sticky; folds on a phone), the test's state and results, and the
 * live preview (sticky, always in view while a test runs). Narrower: the preview sits above the results.
 */
export function Split(props: { panel: unknown; title: string; summary: () => string; status?: unknown; preview?: unknown; children?: unknown }) {
  let $open = false
  const id = nextId("bt-panel")
  return <div class="bt-split">
    <aside class="bt-panel" class:is-open={$open} aria-label={props.title}>
      <button type="button" class="bt-panel-toggle" aria-expanded={() => String($open)} aria-controls={id} onClick={() => { $open = !$open }}>
        <Icon of={sliders} />
        <span class="bt-panel-toggle-text"><strong>{props.title}</strong><span>{() => props.summary()}</span></span>
        <Icon of={chevronDown} class="bt-panel-chev" />
      </button>
      <div class="bt-panel-body" id={id}>{props.panel}</div>
    </aside>
    <div class="bt-side">{props.preview}</div>
    <div class="bt-live">{props.status}{props.children}</div>
  </div>
}

/** A labelled group of the settings panel; `aside` holds small actions (all / none). */
export function Group(props: { title: string; aside?: unknown; children?: unknown }) {
  const id = nextId("bt-group")
  return <div class="bt-group" role="group" aria-labelledby={id}>
    <div class="bt-group-head"><h3 class="bt-group-title" id={id}>{props.title}</h3>{props.aside ? <div class="bt-group-aside">{props.aside}</div> : null}</div>
    {props.children}
  </div>
}

export interface ToggleItem { id: string; label: string; meta?: string | undefined; color?: string | undefined; hint?: string | undefined }
/** A multiple choice as a list of toggle rows (color dot, label, small meta). */
export function Toggles(props: { items: ToggleItem[]; value: () => string[]; set: (v: string[]) => void; disabled?: () => boolean; cols?: 1 | 2 | 3; /** always on (the yardstick): shown pressed, cannot be turned off */ locked?: string }) {
  const on = (id: string): boolean => id === props.locked || props.value().includes(id)
  const flip = (id: string): void => { if (id === props.locked) return; const v = props.value(); props.set(v.includes(id) ? v.filter((x) => x !== id) : props.items.map((i) => i.id).filter((x) => x === id || x === props.locked || v.includes(x))) }
  return <div class={props.cols ? `bt-toggles bt-toggles-${props.cols}` : "bt-toggles"}>
    {props.items.map((it) => <button type="button" class="bt-toggle" class:is-locked={it.id === props.locked} aria-pressed={() => String(on(it.id))} aria-disabled={it.id === props.locked ? "true" : undefined}
      disabled={() => !!props.disabled?.()} title={it.id === props.locked ? t("Kıyas çizgisi: her testte ölçülür, seçimden kaldırılamaz") : it.hint ?? (props.cols === 3 && it.meta ? `${it.label} ${it.meta}` : undefined)} onClick={() => flip(it.id)}>
      {it.color ? <span class="bt-dot" style={{ "--bt-c": it.color }} aria-hidden="true" /> : null}
      <span class="bt-toggle-label">{it.label}</span>
      {it.meta && props.cols !== 3 ? <span class="bt-toggle-meta">{it.meta}</span> : null}
      <span class="bt-toggle-check" aria-hidden="true"><Icon of={it.id === props.locked ? lock : check} /></span>
    </button>)}
  </div>
}

/** "All · None" for a group's head. */
export function AllNone(props: { all: () => void; none: () => void; disabled?: () => boolean }) {
  return <>
    <button type="button" class="bt-link" disabled={() => !!props.disabled?.()} onClick={props.all}>{t("Tümü")}</button>
    <button type="button" class="bt-link" disabled={() => !!props.disabled?.()} onClick={props.none}>{t("Hiçbiri")}</button>
  </>
}

export const libItems = (ids?: (id: string) => boolean): ToggleItem[] => LIBS.filter((l) => !ids || ids(l.id)).map((l) => ({ id: l.id, label: l.name, meta: l.version, color: libColor(l.id) }))

/** One bar of the result list. `value` NaN with `state` "run"/"wait": not in yet. */
export interface BarRow { id: string; name: string; value: number; text: string; /** place counting only clear wins (core.ts › places); ties share it */ place?: number | undefined; factor?: number | undefined; warn?: boolean | undefined; error?: string | undefined; state: "wait" | "run" | "done"; note?: string | undefined }

/** Bars of a result, shortest first; each one grows (motion engine) from its last length as samples come in. Rows keep
 * their element across updates (keyed by id), so a bar animates instead of being redrawn. */
export function Bars(props: { ids: string[]; rows: () => BarRow[]; label: string | (() => string); best?: string }) {
  const row = (id: string): BarRow | undefined => props.rows().find((r) => r.id === id)
  const done = (): BarRow[] => props.rows().filter((r) => r.state === "done" && !r.error && Number.isFinite(r.value))
  const max = (): number => Math.max(0, ...props.rows().filter((r) => Number.isFinite(r.value) && !r.error).map((r) => r.value))
  // pure JavaScript is the yardstick: below the libraries, never the crown
  const order = (id: string): number => { const r = row(id); if (!r) return 999; if (id === BASELINE) return 500; const list = props.rows().filter((x) => Number.isFinite(x.value) && !x.error).sort((a, b) => a.value - b.value); const i = list.findIndex((x) => x.id === id); return i < 0 ? 100 + props.ids.indexOf(id) : i }
  // the crown goes to every library in first place: the fastest and those within its noise (their intervals overlap)
  const best = (id: string): boolean => id !== BASELINE && done().filter((r) => r.id !== BASELINE).length > 1 && row(id)?.state === "done" && row(id)?.place === 1
  const grow = (fill: HTMLElement, id: string): void => {
    let last = 0
    effect(() => {
      const r = row(id), m = max()
      const to = r && !r.error && Number.isFinite(r.value) && m > 0 ? Math.max(0.015, r.value / m) : 0
      if (to === last) return
      animateEl(fill, [{ transform: `scaleX(${last})` }, { transform: `scaleX(${to})` }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" })
      fill.style.setProperty("transform", `scaleX(${to})`)
      last = to
    })
  }
  return <ol class="bt-bars" aria-label={typeof props.label === "function" ? props.label() : props.label}>
    {props.ids.map((id) => <li class="bt-bar" hidden={() => !row(id)} style={() => ({ order: order(id), "--bt-c": libColor(id) })}
      class:is-best={best(id)} class:is-ref={id === BASELINE} class:is-run={row(id)?.state === "run"} class:is-wait={row(id)?.state === "wait"} class:is-error={!!row(id)?.error}>
      <span class="bt-bar-name"><span class="bt-dot" aria-hidden="true" />{() => row(id)?.name ?? ""}
        {id === BASELINE ? <span class="bt-ref" title={t("Çerçeve değil: elle yazılmış DOM kodu, kıyas çizgisi")}>{t("kıyas")}</span> : <Kind id={id} />}
        {() => (best(id) ? <Crown label={props.best} /> : null)}</span>
      <span class="bt-bar-track" aria-hidden="true"><span class="bt-bar-fill" ref={(el: HTMLElement) => grow(el, id)} /></span>
      <span class="bt-bar-value">{() => { const r = row(id); return r ? (r.error ? (r.error.startsWith(TIMEOUT) ? t("süre aşıldı") : t("hata")) : r.state === "wait" && !Number.isFinite(r.value) ? t("sırada") : r.state === "run" && !Number.isFinite(r.value) ? t("ölçülüyor…") : r.text) : "" }}</span>
      <span class="bt-bar-badges">
        {() => { const f = row(id)?.factor; return f !== undefined && Number.isFinite(f) ? <span class="bt-factor" class:is-base={f > 0.995 && f < 1.005} class:is-fast={f < 0.995} title={t("saf JavaScript'e göre katsayı")}>×{f.toFixed(2)}</span> : null }}
        {() => (row(id)?.warn ? <span class="bt-unsure" title={t("Sapma ya da güven aralığı medyanın %15'inden büyük")}><Icon of={alertTriangle} label={t("güvenilir değil")} /></span> : null)}
      </span>
      {() => { const r = row(id), n = r?.error?.startsWith(TIMEOUT) ? r.error : r?.note; return n ? <span class="bt-bar-note">{n}</span> : null }}
    </li>)}
  </ol>
}

/** The winner's mark next to a name (first place; ties within 1 % share it). */
export function Crown(props: { label?: string }) {
  const l = props.label ?? t("En hızlı")
  return <span class="bt-crown" title={l}><Icon of={crown} label={l} /></span>
}

/** A library's kind next to its name: a view library (rendering only) or a framework (routing and more in it). */
export function Kind(props: { id: string }) {
  const k = libById(props.id)?.kind
  return k === "framework" ? <span class="bt-ref" title={t("Yönlendirme ve daha fazlası kendi içinde")}>{t("çatı")}</span>
    : k === "view" ? <span class="bt-ref" title={t("Yalnız görünüm katmanı: yönlendirme, durum ve bileşenler ayrı paketlerden")}>{t("görünüm")}</span> : null
}

/** Busy-machine warning (deviation or confidence interval over 15 % of the median). */
export function Unsure(props: { names: () => string[] }) {
  return () => { const n = props.names(); return n.length ? <p class="bt-warn" role="status"><Icon of={alertTriangle} /><span>{t("Sonuç güvenilir değil, makine meşgul: {0} için sapma ya da güven aralığı medyanın %15'inden büyük. Diğer uygulamaları kapatıp testi yeniden çalıştır.", { 0: n.join(", ") })}</span></p> : null }
}

/** The small window the apps are drawn in while measured. Fixed size, so every library's layout work is equal. */
export function Preview(props: { stage: (el: HTMLDivElement) => void; running: () => boolean; caption: () => string }) {
  return <figure class="bt-preview" class:is-on={props.running()}>
    <figcaption class="bt-preview-bar">
      <span class="bt-preview-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="bt-preview-title">{t("Canlı önizleme")}</span>
      <span class="bt-preview-cap">{() => props.caption()}</span>
      <span class="bt-preview-rec" aria-hidden="true" />
    </figcaption>
    <div class="bt-preview-body">
      <div class="bt-stage" ref={props.stage} aria-hidden="true" />
      <p class="bt-preview-idle" hidden={props.running()}>{t("Test başlayınca ölçülen uygulama burada çizilir.")}</p>
    </div>
  </figure>
}

/** The test's state at the head of the results: what runs now (its library's color), how far, and the start/stop. */
export function Status(props: { pct: () => number; text: () => string; running: () => boolean; lib?: () => string | null; action?: unknown }) {
  return <div class="bt-status" class:is-on={props.running()} style={() => ({ "--bt-c": props.lib?.() ? libColor(props.lib()!) : "var(--m-brand-orange)" })} aria-live="polite">
    <div class="bt-status-row">
      <span class="bt-status-dot" aria-hidden="true" />
      <p class="bt-status-text">{() => props.text()}</p>
      <span class="bt-status-pct" hidden={() => !props.running()}>{() => `%${props.pct()}`}</span>
      {props.action ? <div class="bt-status-action">{props.action}</div> : null}
    </div>
    <div class="bt-meter" hidden={() => !props.running()}><Progress value={props.pct()} max={100} label={t("Test ilerlemesi")} /></div>
  </div>
}
