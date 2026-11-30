// İlk Adımlar (/start): how to begin with March. The examples are MarchIDE's "example" layout (playground/example-ide.tsx):
// the files' tabs and the preview, fitting their panel. The code in the tabs is what the preview builds and draws, and it
// can be edited there. March needs no install to use: a page loads it from cdn.marchjs.com.
import { LinkCard, Grid, KeyValue, Button as CtaButton } from "march/ui";
import { code as codeIcon, globe, sparkles } from "march/icons";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";
import { HOME_STATS } from "../home-stats.gen.ts";
import "./start.css";

// the CDN example: the page a CDN user writes (the stylesheet, the import map, the module) and its plain-JS component
const INDEX_HTML = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="https://cdn.marchjs.com/latest/march.css">
  <script type="importmap">
    { "imports": {
      "march": "https://cdn.marchjs.com/latest/march.js",
      "march/ui": "https://cdn.marchjs.com/latest/ui.js"
    } }
  </script>
</head>
<body>
  <div id="app"></div>
  <script type="module">
    import { render } from "march"
    import { CounterPlain } from "./counter.js"
    render(() => CounterPlain(), document.getElementById("app"))
  </script>
</body>
</html>
`
const COUNTER_JS = `import { signal, h } from "march"
import { Button, Stack } from "march/ui"

export function CounterPlain() {
  const n = signal(0)
  return h(Stack, { direction: "row", align: "center", gap: 3 },
    h(Button, { variant: "primary", onClick: () => n.set(n() + 1) }, "Artır"),
    h("span", null, "Sayaç: ", h("strong", null, n)))
}
`
const COUNTER_TSX = `import { Button, Stack } from "march/ui"

export function Counter() {
  let $n = 0
  const $double = $n * 2
  return <Stack direction="row" align="center" gap={3}>
    <Button variant="primary" on:click={() => $n++}>Artır</Button>
    <span>Sayaç: <strong>{$n}</strong> · iki katı: <strong>{$double}</strong></span>
  </Stack>
}
`
const THEMED_TSX = `import { Button, Card, Stack } from "march/ui"

export function ThemedCards() {
  return <Stack direction="row" gap={3} wrap>
    <Card title="Gece mavisi" m:theme="night">
      <Button variant="primary">Kaydet</Button>
    </Card>
    <Card title="Klasik krem" m:theme="cream">
      <Button variant="primary">Kaydet</Button>
    </Card>
  </Stack>
}
`

const NEXT = [
  { href: "/themes/tokens", title: "Tasarım tokenları", desc: "Renkler, yazı ölçeği, yarıçap ve gölgeler" },
  { href: "/themes", title: "Temalar", desc: "Hazır temalar, tema menüsü, kendi temanı yazmak" },
  { href: "/forms", title: "Formlar", desc: "Şemadan form, doğrulama, seçiciler" },
  { href: "/data", title: "Veri", desc: "Tablo, ağaç, grafikler" },
  { href: "/speed", title: "Hız", desc: "Tembel yükleme, parça bütçeleri, ölçümler" },
  { href: "/api", title: "API başvurusu", desc: "Her dışa aktarımın imzası, açıklaması ve canlı örneği" },
]

export default function Start() {
  return <div class="sc-page">
    <header class="st-hero">
      <span class="st-kicker">İlk Adımlar</span>
      <h1 class="st-title">March ile <span class="st-grad">başla</span></h1>
      <p class="st-lead">Sinyallerle çalışan bir arayüz çatısı. Bileşen bir kez çalışır; bir değer değişince yalnız onu gösteren DOM düğümü güncellenir, sanal DOM yoktur. Kurulum, paket yöneticisi ya da derleme aracı gerekmez: bir sayfa March'ı cdn.marchjs.com'dan yükler.</p>
      <div class="st-cta">
        <CtaButton variant="primary" size="lg" href="/ide-live" icon={sparkles}>MarchIDE'yi aç</CtaButton>
        <CtaButton variant="secondary" size="lg" href="#cdn" icon={globe}>CDN ile başla</CtaButton>
      </div>
      <dl class="st-stats">
        <div><dt>hazır bileşen</dt><dd>{HOME_STATS.components}</dd></div>
        <div><dt>dışa aktarım</dt><dd>{HOME_STATS.exports}</dd></div>
        <div><dt>alt yol (modül)</dt><dd>{HOME_STATS.subpaths}</dd></div>
        <div><dt>çalışma zamanı bağımlılığı</dt><dd>{HOME_STATS.dependencies}</dd></div>
      </dl>
    </header>

    <CodePanel id="tarayicida" step={1} title="Hiçbir şey kurmadan: MarchIDE" blocks={[]} text={<>
      <p>En hızlı yol tarayıcı. MarchIDE bu sitenin içinde çalışır: düzenleyici, canlı önizleme, testler, konsol ve özellik paneli bir arada. Yazdığın March kodunu tarayıcıda derler ve sonucu hemen gösterir. Bitince sayfayı dışa aktarırsın; çıktı, March'ı CDN'den yükleyen sıradan HTML ve JavaScript dosyalarıdır ve istediğin yerde barındırırsın.</p>
      <p>Bu sitedeki her bileşen sayfası da bir MarchIDE'dir: örneği değiştir, Özellikler panelinden seçenekleri dene, kodun canlı hâlini gör.</p>
    </>}>
      <Grid cols={2} gap={3}>
        <LinkCard href="/ide-live" title="MarchIDE'yi aç" description="Boş bir sayfayla başla, yaz, dışa aktar" icon={sparkles} tone="primary" />
        <LinkCard href="/buttons/button" title="Bir bileşenle başla" description="Button sayfası: örnekler, seçenekler, canlı kod" icon={codeIcon} tone="info" />
      </Grid>
    </CodePanel>

    <CodePanel id="cdn" step={2} title="Tek bir HTML dosyası, CDN'den" blocks={[]} text={<>
      <p>Derleme olmadan da çalışır. March'ın her modülü cdn.marchjs.com'da tarayıcının doğrudan yüklediği bir ES modülüdür; tek bir stil dosyası temayı ve bileşen stillerini getirir. Import map, kodundaki <code>"march"</code> ve <code>"march/ui"</code> adlarını bu adreslere bağlar.</p>
      <p>Derleyici olmayınca March dilinin kısaltmaları da yoktur; aynı bileşen düz JavaScript'le yazılır: <code>signal(0)</code> bir değer tutar, <code>n.set(…)</code> onu değiştirir, <code>h()</code> bir öğe ya da bileşen oluşturur. Çocuk olarak verilen <code>n</code> canlı metindir: değer değişince yalnız o metin güncellenir. Sağdaki önizleme tam bu kodu derleyip çizer; kodu değiştir, önizleme de değişir. <code>latest/</code> en yeni sürümü izler; yayındaki bir sitede sürümü sabitle (<code>https://cdn.marchjs.com/0.3.45/march.js</code>).</p>
    </>}>
      <ExampleIde label="Tek HTML dosyası" files={[{ name: "counter.js", code: COUNTER_JS }, { name: "index.html", code: INDEX_HTML }]} />
    </CodePanel>

    <CodePanel id="march-dili" step={3} title="March diliyle aynı bileşen" blocks={[]} text={<>
      <p>MarchIDE'de (ya da March derleyicisiyle) aynı sayaç daha kısa yazılır. <code>$</code> ile başlayan bir değişken bir sinyaldir: <code>let $n = 0</code> onu oluşturur, <code>$n++</code> günceller, JSX içindeki <code>{"{$n}"}</code> canlı metindir. <code>const $double = $n * 2</code> türetilmiş bir değerdir; <code>$n</code> değişince kendiliğinden yeniden hesaplanır.</p>
      <p>Bileşen fonksiyonu yalnız bir kez çalışır; tıklamada yeniden çalışan bir şey yoktur, yalnız iki <code>strong</code> içindeki metin değişir. Derleyici bu kodu 2. bölümdeki düz JavaScript'in karşılığına çevirir.</p>
    </>}>
      <ExampleIde label="March diliyle sayaç" files={[{ name: "Counter.tsx", code: COUNTER_TSX }]} />
    </CodePanel>

    <CodePanel id="tema" step={4} title="Bileşenler ve tema" blocks={[]} text={<>
      <p>March {HOME_STATS.components} hazır bileşenle gelir: düğmeler, formlar, tablolar, grafikler, katmanlar, düzen. Hepsi tasarım tokenlarıyla çizilir, bu yüzden bir tema bütün bileşenleri birlikte değiştirir.</p>
      <p>Bir temayı bütün sayfaya üst çubuktaki menüden uygularsın; <code>m:theme</code> ise yalnız bir bölümü başka bir temada çizer. Önizlemedeki iki kart aynı bileşenlerdir, yalnız temaları farklıdır; <code>m:theme</code> değerini <code>neon</code> yapıp dene.</p>
    </>}>
      <ExampleIde label="Bileşenler ve tema" files={[{ name: "ThemedCards.tsx", code: THEMED_TSX }]} />
    </CodePanel>

    <CodePanel id="bagimlilik" title="Neden kurulum yok?" blocks={[]} text={<>
      <p>March'ın çalışma zamanında hiçbir bağımlılığı yoktur; tarayıcıdan başka bir şeye ihtiyaç duymaz. Kendi bilgisayarında bir derleme hattı kurmak istersen (esbuild eklentisi, sayfa başına parçalar, boyut bütçeleri) yolu GitHub deposundaki README'de anlatılır. Bu isteğe bağlıdır; March'ı kullanmak için gerekmez.</p>
    </>}>
      <KeyValue items={[
        { label: "Çalışma zamanı bağımlılığı", value: "yok" },
        { label: "Kullanmak için gereken", value: "bir tarayıcı" },
        { label: "Yükleme", value: "cdn.marchjs.com (her modül ayrı dosya, önbelleklenir)" },
        { label: "Geliştirme", value: "MarchIDE: düzenleyici, önizleme, testler, dışa aktarma" },
      ]} />
    </CodePanel>

    <CodePanel id="sonraki" title="Sonraki adımlar" blocks={[]} text={<p>Her bileşenin kendi sayfası var; örnekler canlıdır ve kodları yanlarındadır.</p>}>
      <Grid cols={3} gap={3}>{NEXT.map((n) => <LinkCard href={n.href} title={n.title} description={n.desc} />)}</Grid>
    </CodePanel>
  </div>
}
