// /seo: SEO on one page. Each section explains one idea and shows it in MarchIDE's "example" layout (the preview and
// the code that draws it; it can be edited): the live head (useHead writes the preview's own <head> and reads it back),
// canonical and og:url on a history-routed site, JSON-LD builders, the page check (checkHtml, what `march seo check`
// runs) and what `march build` writes when it prerenders. The old topic pages (/seo/live-head, /history-site, /json-ld,
// /seo-check, /prerender) open this page at their section.
import { Section } from "../demo.tsx";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

const LIVE_TSX = `import { effect } from 'march'
import { CodeView, Field, Segmented, Stack, TextInput, Textarea, Toggle } from 'march/ui'
import { installSeo, useHead, headTags } from 'march/seo'

// Once, at start-up: a title template and the head every page shares (route heads plug in here too).
// jsonLd: false because this preview, like the site around it, runs under a Trusted Types CSP, where script text
// written at run time is blocked; such pages get their JSON-LD at build time (see the prerender example).
installSeo({ titleTemplate: '%s · Mağaza', jsonLd: false, defaults: { og: { siteName: 'Mağaza', locale: 'tr_TR' }, twitter: {} } })

// Reads the real document.head back: the title and every tag March wrote (they carry data-m-head).
function readHead(): string {
  const lines = ['<title>' + document.title + '</title>']
  for (const el of Array.from(document.head.querySelectorAll('[data-m-head]'))) lines.push(el.outerHTML)
  return lines.join('\\n')
}

export function LiveHead() {
  let $live = true
  let $title = 'Kırmızı koşu ayakkabısı'
  let $desc = 'Hafif, nefes alan üst yüzey ve yumuşak taban: günlük koşu için kırmızı ayakkabı, 36–46 numara.'
  let $image = 'https://shop.example/img/kirmizi.jpg'
  let $type = 'website'
  // useHead takes a function: the signals it reads keep the head up to date, and its tags go away with the component
  // (or as soon as it returns null)
  useHead(() => ($live ? {
    title: $title,
    description: $desc,
    og: { type: $type, image: { url: $image, alt: $title } },
    twitter: { card: 'summary_large_image' },
  } : null))
  // headTags() changes once March has written document.head: read the head back then
  let $head = ''
  effect(() => { headTags(); $head = readHead() })
  return <Stack gap={3}>
    <Toggle bind:value={$live} label="useHead açık" />
    <Field label="Başlık (title, og:title, twitter:title)"><TextInput bind:value={$title} /></Field>
    <Field label="Açıklama" help={$desc.length + ' karakter (50–160 önerilir)'}><Textarea bind:value={$desc} rows={2} /></Field>
    <Field label="Görsel (og:image)"><TextInput bind:value={$image} /></Field>
    <Segmented bind:value={$type} aria-label="og:type" options={[{ value: 'website', label: 'website' }, { value: 'article', label: 'article' }, { value: 'product', label: 'product' }]} />
    <CodeView lang="html" code={$head} wrap label="Önizlemenin document.head içeriği" />
  </Stack>
}
`

const HISTORY_TSX = `import { CodeView, Field, Segmented, Stack, TextInput } from 'march/ui'
import { resolveHead, headToHtml, type HeadInput } from 'march/seo'

// The same page head, as an app would give it: the defaults first, then the route's own head (later ones win).
const DEFAULTS: HeadInput = { titleTemplate: '%s · Mağaza', og: { siteName: 'Mağaza' }, twitter: {} }
const PAGE: HeadInput = {
  title: 'Kırmızı koşu ayakkabısı',
  description: 'Hafif, nefes alan üst yüzey ve yumuşak taban: günlük koşu için kırmızı ayakkabı.',
  og: { image: '/img/kirmizi.jpg' },
}

export function HistorySite() {
  let $site = 'https://shop.example'
  let $path = '/ayakkabi/kirmizi'
  let $mode = 'history'
  // canonical: true becomes an absolute URL from site + path, and og:url follows it; a relative og:image gets the
  // site too. With hash routing every route is the same document, so installSeo writes no canonical by itself:
  // here the canonical input is simply left out.
  const $tags = resolveHead([DEFAULTS, $mode === 'history' ? { canonical: true } : null, PAGE], { site: $site, path: $path })
  return <Stack gap={3}>
    <Segmented bind:value={$mode} aria-label="Yönlendirme" options={[{ value: 'history', label: 'Geçmiş (history)' }, { value: 'hash', label: 'Hash (#/)' }]} />
    <Stack direction="row" gap={2} wrap>
      <Field label="Site adresi (site)"><TextInput bind:value={$site} /></Field>
      <Field label="Rota yolu"><TextInput bind:value={$path} /></Field>
    </Stack>
    <CodeView lang="html" code={headToHtml($tags)} wrap label="Üretilen head etiketleri" />
  </Stack>
}
`

const JSONLD_TSX = `import { CodeView, Field, Segmented, Stack, TextInput } from 'march/ui'
import { ld, resolveHead, headToHtml } from 'march/seo'

const SITE = 'https://shop.example'

export function JsonLdBuilders() {
  let $kind = 'product'
  let $name = 'Kırmızı koşu ayakkabısı'
  let $price = '1499.90'
  // each builder returns a plain schema.org object; empty fields are left out
  const $data = $kind === 'product'
    ? ld.product({ name: $name, price: $price, currency: 'TRY', availability: 'InStock', brand: 'Örnek', image: SITE + '/img/kirmizi.jpg' })
    : $kind === 'article'
      ? ld.article({ headline: $name, datePublished: '2026-11-01', author: 'Editör' })
      : ld.website({ name: $name, url: SITE, search: SITE + '/ara?q={q}' })
  // breadcrumbs from [name, path] pairs: relative paths become absolute with the site
  const crumbs = ld.breadcrumbs([['Ana sayfa', '/'], ['Ayakkabı', '/ayakkabi'], ['Kırmızı', '/ayakkabi/kirmizi']], SITE)
  // as a head input (useHead or a route's head) they become script blocks; text cannot close the tag early,
  // because the characters < > & are written escaped
  const $html = headToHtml(resolveHead([{ jsonLd: [$data, crumbs] }]))
  return <Stack gap={3}>
    <Segmented bind:value={$kind} aria-label="Tür" options={[{ value: 'product', label: 'ld.product' }, { value: 'article', label: 'ld.article' }, { value: 'website', label: 'ld.website' }]} />
    <Stack direction="row" gap={2} wrap>
      <Field label="Ad / başlık"><TextInput bind:value={$name} /></Field>
      <Field label="Fiyat (ürün)"><TextInput bind:value={$price} /></Field>
    </Stack>
    <CodeView lang="json" code={JSON.stringify($data, null, 2)} label="Nesne" />
    <CodeView lang="html" code={$html} wrap label="head içine yazılan" />
  </Stack>
}
`

const CHECK_TSX = `import { Badge, Button, CodeView, Field, Stack, Textarea, Toggle } from 'march/ui'
import { checkHtml, formatIssues, type SeoIssue } from 'march/seo'

// A page with the usual mistakes: no description, no canonical, an image without alt, no lang.
const SAMPLE = [
  '<html><head><title>Ürünler</title></head>',
  '<body><h1>Ürünler</h1><img src="kapak.jpg"></body></html>',
].join('\\n')

// The same command line in a project: march build, then the check over every built page.
const CLI = [
  '$ march build && march seo check',
  'dist/index.html: error canonical          missing <link rel="canonical">',
  'dist/urun/index.html: warn  description-length description is 31 characters (aim for 50–160)',
  '✖ 2 page(s): 1 error(s), 1 warning(s)',
].join('\\n')

function Summary(props: { issues: SeoIssue[] }) {
  const errors = props.issues.filter((i) => i.level === 'error').length
  const warns = props.issues.length - errors
  return <Badge tone={errors ? 'danger' : warns ? 'warn' : 'success'}>{errors} hata · {warns} uyarı</Badge>
}

export function SeoCheck() {
  let $html = SAMPLE
  // hash-routed apps have one document for every route: they turn the canonical rule off
  let $canonical = true
  // checkHtml is text only (a small tag scanner, no DOM): the same function runs in the build and in a browser
  const $issues = checkHtml($html, { canonical: $canonical })
  let $own: SeoIssue[] | null = null
  // this preview's own document, as it is now
  const checkOwn = () => { $own = checkHtml(document.documentElement.outerHTML, { canonical: false }) }
  return <Stack gap={3}>
    <Field label="Denetlenecek HTML"><Textarea bind:value={$html} rows={4} /></Field>
    <Stack direction="row" gap={2} align="center" wrap>
      <Toggle bind:value={$canonical} label="canonical kuralı" />
      <Summary issues={$issues} />
    </Stack>
    <CodeView code={$issues.length ? formatIssues('sayfa.html', $issues) : '✔ sorun yok'} wrap label="Sonuç" />
    <Stack direction="row" gap={2} align="center" wrap>
      <Button on:click={checkOwn}>Bu önizlemeyi denetle</Button>
      {() => ($own ? <Summary issues={$own} /> : null)}
    </Stack>
    {() => ($own ? <CodeView code={$own.length ? formatIssues('önizleme', $own) : '✔ sorun yok'} wrap label="Önizleme" /> : null)}
    <CodeView lang="sh" code={CLI} wrap label="Komut satırında" />
  </Stack>
}
`

const PRERENDER_TSX = `import { CodeView, Field, Segmented, Stack, TextInput, Toggle } from 'march/ui'
import { resolveHead, headToHtml, ld, type HeadInput } from 'march/seo'

// A small shop: its routes and each route's head (in an app: createRouter({ routes: { '/x': { load, head } } })).
type Route = { path: string; head: HeadInput }
const ROUTES: Route[] = [
  { path: '/', head: { title: 'Ana sayfa', description: 'Koşu, yürüyüş ve günlük ayakkabılar; aynı gün kargo ve kolay iade.', jsonLd: ld.website({ name: 'Mağaza', url: 'https://shop.example' }) } },
  { path: '/ayakkabi', head: { title: 'Ayakkabılar', description: 'Bütün ayakkabılar: numara, renk ve fiyata göre süz, karşılaştır.' } },
  { path: '/yonetim', head: { title: 'Yönetim', robots: 'noindex' } },
]
const DEFAULTS: HeadInput = { titleTemplate: '%s · Mağaza', og: { siteName: 'Mağaza' }, twitter: {} }

// The head march build writes into each route's index.html: resolveHead + headToHtml, the same two calls the build
// makes. mark: true adds data-m-head, so the page adopts these tags when it starts instead of writing them twice.
const headFor = (r: Route, site: string, hash: boolean) =>
  headToHtml(resolveHead([DEFAULTS, hash ? null : { canonical: true }, r.head], { site, path: r.path }), { mark: true })

// sitemap.xml and robots.txt are written by the build itself (not part of march/seo); these few lines follow its
// rules: only indexed routes go into the sitemap, and with hash routing only the start page has an address of its own.
function sitemapXml(site: string, paths: string[]): string {
  const day = new Date().toISOString().slice(0, 10)
  const urls = paths.map((p) => '  <url><loc>' + site + p + '</loc><lastmod>' + day + '</lastmod></url>')
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>'].join('\\n')
}
function robotsTxt(disallow: string[], sitemap: string): string {
  const rules = disallow.length ? disallow.map((p) => 'Disallow: ' + p) : ['Allow: /']
  return ['User-agent: *', ...rules, '', 'Sitemap: ' + sitemap].join('\\n')
}

export function Prerender() {
  let $site = 'https://shop.example'
  let $hash = false
  let $disallow = '/yonetim'
  let $file = '/'
  const $indexed = $hash ? ['/'] : ROUTES.filter((r) => !/noindex/.test(r.head.robots ?? '')).map((r) => r.path)
  const $out = $file === 'sitemap.xml'
    ? sitemapXml($site, $indexed)
    : $file === 'robots.txt'
      ? robotsTxt($disallow.split(',').map((s) => s.trim()).filter(Boolean), $site + '/sitemap.xml')
      : headFor(ROUTES.find((r) => r.path === $file) ?? ROUTES[0]!, $site, $hash)
  return <Stack gap={3}>
    <Stack direction="row" gap={2} wrap>
      <Field label="site"><TextInput bind:value={$site} /></Field>
      <Field label="robots: disallow (virgülle)"><TextInput bind:value={$disallow} /></Field>
    </Stack>
    <Toggle bind:value={$hash} label="Hash yönlendirme" />
    <Segmented bind:value={$file} aria-label="Dosya" options={[
      { value: '/', label: 'index.html' }, { value: '/ayakkabi', label: 'ayakkabi/' }, { value: '/yonetim', label: 'yonetim/' },
      { value: 'sitemap.xml', label: 'sitemap.xml' }, { value: 'robots.txt', label: 'robots.txt' }]} />
    <CodeView lang={$file === 'robots.txt' ? 'txt' : 'html'} code={$out} wrap label="dist içine yazılan" />
  </Stack>
}
`

/** The old topic pages and the sections they open at. */
const OLD: Record<string, string> = { "live-head": "canli-head", "history-site": "gecmis-yonlendirme", "json-ld": "json-ld", "seo-check": "seo-denetimi", "prerender": "on-isleme" }

export default function Seo(props: { params?: { rest?: string } }) {
  const at = OLD[(props.params?.rest ?? "").split("/")[0] ?? ""]
  if (at) queueMicrotask(() => document.getElementById(at)?.scrollIntoView({ block: "start" }))
  return <Section kicker="Temel" title="SEO" lead="Rota başına başlık ve meta, Open Graph ve Twitter kartları, JSON-LD, derlemede ön işleme (prerender), sitemap.xml ve robots.txt. Hepsi yönlendiriciyle bütünleşik.">
    <CodePanel id="canli-head" step={1} title="Canlı head: useHead()" text={<>
      <p><code>installSeo</code> uygulama açılırken bir kez çağrılır: başlık şablonu ve her sayfanın ortak etiketleri. <code>useHead</code> bir bileşenin etiketlerini ekler; bir fonksiyon verilirse okuduğu sinyaller değişince <code>&lt;head&gt;</code> hemen güncellenir, bileşen kalkınca etiketleri de kalkar. Kaynaklar sırayla birleşir: varsayılanlar, rota, bileşenler; sonra gelen kazanır.</p>
      <p>Önizleme kendi belgesi olan bir çerçevedir: etiketler onun <code>document.head</code>'ine yazılır ve alttaki kutu o head'i geri okur. Başlığı ya da görseli değiştir, <code>og:title</code> ve <code>twitter:image</code> da birlikte değişir; "useHead açık"ı kapat, March'ın yazdığı etiketler kalkar.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="Canlı head" files={[{ name: "LiveHead.tsx", code: LIVE_TSX }]} /></div>
    </CodePanel>

    <CodePanel id="gecmis-yonlendirme" step={2} title="Geçmiş yönlendirmeli bir sitede" text={<>
      <p><code>resolveHead</code> girdileri birleştirip yazılacak etiketleri verir, <code>headToHtml</code> onları HTML'e çevirir. Site adresi ve rota yolu verilince <code>canonical: true</code> mutlak bir adres olur, <code>og:url</code> onu izler ve göreli <code>og:image</code> da mutlak olur.</p>
      <p>Hash yönlendirmede her rota aynı belgedir; bu yüzden kendiliğinden canonical yazılmaz. Yönlendirmeyi "Hash"e çevir ve <code>canonical</code> ile <code>og:url</code> satırlarının kalktığını gör; yolu değiştir, adresler birlikte değişir.</p>
    </>}>
      <ExampleIde label="Geçmiş yönlendirme" files={[{ name: "HistorySite.tsx", code: HISTORY_TSX }]} />
    </CodePanel>

    <CodePanel id="json-ld" step={3} title="Üretilen JSON-LD" text={<>
      <p><code>ld.product</code>, <code>ld.article</code>, <code>ld.website</code> ve <code>ld.breadcrumbs</code> schema.org nesneleri kurar; boş alanlar yazılmaz. Head girdisinde <code>jsonLd</code> olarak verilince <code>application/ld+json</code> blokları olurlar; <code>&lt;</code>, <code>&gt;</code> ve <code>&amp;</code> kaçışlı yazıldığı için metin bloğu erken kapatamaz.</p>
      <p>Bu vitrin gibi Trusted Types CSP'li sayfalarda çalışma anında betik metni yazılamaz: orada <code>{"installSeo({ jsonLd: false })"}</code> kullanılır ve JSON-LD derlemede yazılır. Türü değiştir, fiyata <code>{"</script>"}</code> yazmayı dene.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="JSON-LD" files={[{ name: "JsonLdBuilders.tsx", code: JSONLD_TSX }]} /></div>
    </CodePanel>

    <CodePanel id="seo-denetimi" step={4} title="march seo check" text={<>
      <p><code>march seo check</code> derlenen her sayfada eksik başlık, açıklama, canonical, alt metni, <code>lang</code>, <code>h1</code> ve geçersiz JSON-LD arar; hata varsa çıkış kodu sıfırdan farklıdır, CI'da derlemeyi durdurur. Denetimi yapan <code>checkHtml</code> march/seo'dan gelir ve yalnız metin okur, bu yüzden tarayıcıda da çalışır.</p>
      <p>HTML'e <code>lang="tr"</code>, bir açıklama meta'sı ve görsele <code>alt</code> ekle: hatalar tek tek kaybolur. "Bu önizlemeyi denetle" önizlemenin kendi belgesini denetler.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="SEO denetimi" files={[{ name: "SeoCheck.tsx", code: CHECK_TSX }]} /></div>
    </CodePanel>

    <CodePanel id="on-isleme" step={5} title="Ön işleme (prerender) ve hidrasyon" text={<>
      <p><code>march.config.js</code> içinde <code>{"seo: { site, prerender: true, sitemap: true, robots: { disallow } }"}</code> açıkken <code>march build</code> her rotayı derleme sırasında HTML'e çevirir (head dahil), sonra <code>sitemap.xml</code> ve <code>robots.txt</code> yazar. Tarayıcıda <code>hydrate()</code> (march/seo/hydrate) hazır sayfayı boş kare olmadan devralır; adres başka bir rotayı gösterirse ön işlenmiş içerik hemen kaldırılır.</p>
      <p>Örnek, derlemenin yazdığı dosyaları aynı fonksiyonlarla üretir: head <code>resolveHead</code> ve <code>headToHtml</code> ile, sitemap ve robots aynı kurallarla. <code>noindex</code> rotanın sitemap'e girmediğine bak; hash yönlendirmeyi aç, sitemap'te yalnız açılış sayfası kalır ve canonical yazılmaz.</p>
    </>}>
      <div class="cp-tall"><ExampleIde label="Ön işleme" files={[{ name: "Prerender.tsx", code: PRERENDER_TSX }]} /></div>
    </CodePanel>
  </Section>
}
