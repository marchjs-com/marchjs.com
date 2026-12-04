// /e and /e/<code>: March's error codes. Every error March reports links here (`March M2003: … → marchjs.com/e/M2003`):
// the page shows what the code means, why March has the rule, the exact fix and a bad / good example, as `march why`
// prints it. The data is the release's catalog (cdn.marchjs.com/<version>/errors.json from March's errors/catalog.js),
// which tools/ai-pages.mjs publishes as e/errors.json; /e lists every code. The catalog's texts are English (as in the
// CLI and the error messages); the page's own texts follow the site's language (Turkish or English).
import "./e.css";
import "../hub.css";
import { SearchBox, Badge, CodeView, CopyButton } from "march/ui";
import { Link, params } from "march/router";
import { appUrl } from "march/base";
import { locale, signal, computed } from "march";

interface ErrorEntry { area: string; title: string; severity: "error" | "warning"; what: string; why: string; fix: string; bad?: string; good?: string; fixable?: boolean; since: string; retired?: string; docs: string }
interface Catalog { version: string; count: number; errors: Record<string, ErrorEntry> }

const TEXT = {
  tr: { kicker: "Hata kodları", name: "March hata kodları", lead: "March'ın bildirdiği her hata ve uyarının kalıcı bir kodu var: derleyici (M1xxx), çalışma zamanı (M2xxx, M3xxx), march check (M4xxx), bileşenler (M5xxx) ve CLI (M6xxx). Bir kodun anlamı hiç değişmez.",
    codes: "kod", search: "Ara: M2003, string style, bind…", searchName: "Hata kodu ara", what: "Ne oldu", why: "Neden", fix: "Düzeltme", bad: "Hatalı", good: "Doğru",
    fixable: "march fix düzeltir", retired: (v: string) => `${v} sürümünde kaldırıldı`, since: (v: string) => `${v} sürümünden beri`, all: "Tüm hata kodları", cli: "Terminalde",
    error: "hata", warning: "uyarı", none: "Eşleşen kod yok.", loading: "Yükleniyor…", notFound: (c: string) => `${c} diye bir March hata kodu yok.`,
    missing: "Bu sürümün hata kataloğu henüz yayında değil; terminalde march why <kod> aynı bilgiyi verir.",
    areas: { compiler: "Derleyici", runtime: "Çalışma zamanı: çekirdek", module: "Çalışma zamanı: modüller", check: "march check bulguları", component: "Bileşenler", tool: "CLI ve araçlar" } as Record<string, string> },
  en: { kicker: "Error codes", name: "March error codes", lead: "Every error and warning March reports has a stable code: the compiler (M1xxx), the runtime (M2xxx, M3xxx), march check (M4xxx), components (M5xxx) and the CLI (M6xxx). A code never changes meaning.",
    codes: "codes", search: "Search: M2003, string style, bind…", searchName: "Search the error codes", what: "What happened", why: "Why", fix: "Fix", bad: "Bad", good: "Good",
    fixable: "march fix applies it", retired: (v: string) => `retired in ${v}`, since: (v: string) => `since ${v}`, all: "All error codes", cli: "In a terminal",
    error: "error", warning: "warning", none: "No code matches.", loading: "Loading…", notFound: (c: string) => `There is no March error code ${c}.`,
    missing: "This release's error catalog is not published yet; march why <code> in a terminal gives the same.",
    areas: { compiler: "Compiler", runtime: "Runtime: core", module: "Runtime: modules", check: "march check findings", component: "Components", tool: "CLI and tools" } as Record<string, string> },
}
type Texts = (typeof TEXT)["tr"]
const textsOf = (loc: string): Texts => (loc.split("-")[0] === "tr" ? TEXT.tr : TEXT.en)
/** CodeView's language for an area's examples: shell commands for the CLI codes, TSX for the rest. */
const codeLang = (area: string): string => (area === "tool" ? "sh" : "tsx")
const AREAS = ["compiler", "runtime", "module", "check", "component", "tool"]

// loaded once per visit, from the site's own origin (app-root relative: /e/M2003 is two levels deep)
let catalog: Promise<Catalog | null> | null = null
const load = (): Promise<Catalog | null> => (catalog ??= fetch(appUrl("e/errors.json")).then((r) => (r.ok ? (r.json() as Promise<Catalog>) : null), () => null))

export default function ErrorCodes(): Element {
  const T = computed(() => textsOf(locale()))
  const data = signal<Catalog | null | undefined>(undefined)
  void load().then((c) => data.set(c))
  // the code from the address: /e/M2003 (also /e/m2003 and /e/2003, as `march why` takes them)
  const code = computed(() => { const raw = String(params()["rest"] ?? "").split("/")[0] ?? ""; const m = /^m?(\d{4})$/i.exec(raw); return m ? `M${m[1]}` : raw ? raw.toUpperCase() : "" })
  return <div class="sc-hub sc-e">
    {() => {
      const t = T(), c = data(), k = code()
      if (c === undefined) return <p class="sc-e-note">{t.loading}</p>
      if (c === null) return <Head t={t} count={null}><p class="sc-e-note">{t.missing}</p></Head>
      if (!k) return <List t={t} c={c} />
      const e = c.errors[k]
      if (!e) return <><Head t={t} count={c.count}><p class="sc-e-note" role="status">{t.notFound(k)}</p></Head><List t={t} c={c} bare /></>
      return <Entry t={t} k={k} e={e} />
    }}
  </div>
}

function Head(props: { t: Texts; count: number | null; children?: unknown }): Element {
  return <header class="sc-hub-head" data-m-color="red">
    <div class="sc-hub-head-text">
      <span class="sc-kicker">{props.t.kicker}</span>
      <h1 class="sc-h1">{props.t.name}</h1>
      <p class="sc-lead">{props.t.lead}</p>
      {props.children}
    </div>
    {props.count != null ? <div class="sc-hub-count">{props.count}<small>{props.t.codes}</small></div> : null}
  </header>
}

/** Every code by area, filtered by the search box (code, title or text). */
function List(props: { t: Texts; c: Catalog; bare?: boolean }): Element {
  let $q = ""
  const all = Object.entries(props.c.errors)
  const shown = computed(() => {
    const s = $q.trim().toLowerCase()
    return s ? all.filter(([k, e]) => k.toLowerCase().includes(s) || `${e.title} ${e.what} ${e.fix}`.toLowerCase().includes(s)) : all
  })
  return <>
    {props.bare ? null : <Head t={props.t} count={props.c.count} />}
    <div class="sc-hub-filter"><SearchBox class="sc-hub-q sc-e-q" bind:value={$q} placeholder={props.t.search} label={props.t.searchName} /></div>
    <div class="sc-hub-groups">
      {() => {
        const list = shown()
        if (!list.length) return <p class="sc-e-note">{props.t.none}</p>
        return AREAS.map((a) => {
          const rows = list.filter(([, e]) => e.area === a)
          return rows.length ? <section class="sc-hub-group">
            <h2 class="sc-hub-group-title">{props.t.areas[a] ?? a}</h2>
            <ul class="sc-e-list">{rows.map(([k, e]) => <li><Link class="sc-e-row" href={`/e/${k}`}>
              <code class="sc-e-code">{k}</code><span class="sc-e-title">{e.title}</span>
              {e.severity === "warning" ? <Badge tone="warn">{props.t.warning}</Badge> : null}
            </Link></li>)}</ul>
          </section> : null
        })
      }}
    </div>
  </>
}

/** One code: what, why, the fix, bad and good code, and the `march why` line. */
function Entry(props: { t: Texts; k: string; e: ErrorEntry }): Element {
  const { t, k, e } = props
  const why = `march why ${k}`
  return <article class="sc-e-entry">
    <Link class="sc-e-back" href="/e">← {t.all}</Link>
    <header class="sc-e-head">
      <h1 class="sc-h1"><code class="sc-e-code">{k}</code> {e.title}</h1>
      <div class="sc-e-tags">
        <Badge tone="neutral">{t.areas[e.area] ?? e.area}</Badge>
        <Badge tone={e.severity === "error" ? "danger" : "warn"}>{e.severity === "error" ? t.error : t.warning}</Badge>
        {e.fixable ? <Badge tone="success">{t.fixable}</Badge> : null}
        <Badge tone="neutral">{e.retired ? t.retired(e.retired) : t.since(e.since)}</Badge>
      </div>
    </header>
    <dl class="sc-e-facts">
      <dt>{t.what}</dt><dd>{e.what}</dd>
      <dt>{t.why}</dt><dd>{e.why}</dd>
      <dt>{t.fix}</dt><dd class="sc-e-fix">{e.fix}</dd>
    </dl>
    {e.bad ? <section class="sc-e-code-block sc-e-bad"><h2>✖ {t.bad}</h2><CodeView code={e.bad} lang={codeLang(e.area)} label={`${k}: ${t.bad}`} /></section> : null}
    {e.good ? <section class="sc-e-code-block sc-e-good"><h2>✔ {t.good}</h2><CodeView code={e.good} lang={codeLang(e.area)} label={`${k}: ${t.good}`} /></section> : null}
    <p class="sc-e-cli">{t.cli}: <code>{why}</code> <CopyButton text={why} /></p>
  </article>
}
