// Showcase stage for ErrorPage: the five states side by side in one card ("section" size), each with its own moving
// drawing. The search box answers under the page, "Tekrar dene" waits a moment like a real request, the maintenance
// countdown runs to a time a few minutes ahead. Nothing leaves the page. Every option is read.
import { ErrorPage } from "march/components/app/error-page";
import { Card } from "march/components/data/card";

export const code = `<ErrorPage kind="404" onSearch={(q) => navigate(\`/ara?q=\${encodeURIComponent(q)}\`)} />
<ErrorPage kind="500" requestId={id} details={error} onRetry={() => users.refetch()} />
<ErrorPage kind="maintenance" eta={endsAt} />
<ErrorPage kind="forbidden" contactHref="mailto:destek@ornek.com" size="section" headingLevel={2} />`

type V = { kind: string; size: string; search: boolean; eta: number; details: boolean; contact: boolean; code: boolean; title: string; motion: string };

const STACK = `TypeError: Cannot read properties of undefined (reading "rota")
    at haritayiCiz (harita.ts:42:17)
    at yukle (sayfa.ts:12:5)`

export default function ErrorPageDemo(props: { values: V }) {
  let $said = ""
  return <div class="sc-stage">
    <Card>
      {() => {
        const v = props.values
        return <ErrorPage kind={v.kind as "404"} size={v.size as "section"} headingLevel={2}
          code={v.code ? undefined : false} title={v.title || undefined}
          onSearch={v.search ? (q: string) => { $said = `“${q}” için 3 sonuç bulundu` } : undefined}
          eta={v.kind === "maintenance" ? Date.now() + v.eta * 60e3 : undefined} onEtaEnd={() => { $said = "Bakım bitti, sayfa açılıyor" }}
          details={v.details ? STACK : undefined} requestId={v.details ? "req_7f3a9c" : undefined}
          contactHref={v.contact ? "mailto:destek@ornek.com" : undefined}
          onRetry={() => new Promise<void>((done) => setTimeout(() => { $said = "Yeniden denendi: sunucu hâlâ meşgul"; done() }, 900))}
          onBack={() => { $said = "Geri dönülüyor…" }}
          motion={v.motion === "off" ? false : "subtle"} />
      }}
    </Card>
    <p class="sc-demo-call" aria-live="polite">{() => $said}</p>
  </div>
}
