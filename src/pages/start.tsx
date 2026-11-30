// İlk Adımlar (/start): how to begin with March. Each panel is the live result with its code right beside it, in colour;
// that code is cut from this file (the // <code:id> marks, tools/gen-page-code.mjs), so it is always the code that runs.
// March needs no install to use: a page loads it from cdn.marchjs.com, and MarchIDE builds and exports in the browser.
import { LinkCard, Grid, KeyValue } from "march/ui";
import { CodePanel } from "../code-panel.tsx";
import { CODE } from "./start.code.gen.ts";
// <code:plain>
import { signal, h } from "march"
import { Button, Stack } from "march/ui"
// </code:plain>
// <code:theme>
import { Card } from "march/ui"
// </code:theme>

// <code:plain>
export function CounterPlain() {
  const n = signal(0)
  return h(Stack, { direction: "row", align: "center", gap: 3 },
    h(Button, { variant: "primary", onClick: () => n.set(n() + 1) }, "Artır"),
    h("span", null, "Sayaç: ", h("strong", null, n)))
}
// </code:plain>

// <code:counter>
export function Counter() {
  let $n = 0
  const $double = $n * 2
  return <Stack direction="row" align="center" gap={3}>
    <Button variant="primary" on:click={() => $n++}>Artır</Button>
    <span>Sayaç: <strong>{$n}</strong> · iki katı: <strong>{$double}</strong></span>
  </Stack>
}
// </code:counter>

// <code:theme>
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
// </code:theme>

// the page a CDN user writes: the stylesheet, the import map and the module that renders the counter above
const HTML_PAGE = `<!doctype html>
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
</html>`

const NEXT = [
  { href: "/themes/tokens", title: "Tasarım tokenları", desc: "Renkler, yazı ölçeği, yarıçap ve gölgeler" },
  { href: "/themes", title: "Temalar", desc: "Hazır temalar, tema menüsü, kendi temanı yazmak" },
  { href: "/forms", title: "Formlar", desc: "Şemadan form, doğrulama, seçiciler" },
  { href: "/data", title: "Veri", desc: "Tablo, ağaç, grafikler" },
  { href: "/speed", title: "Hız", desc: "Tembel yükleme, parça bütçeleri, ölçümler" },
  { href: "/api", title: "API başvurusu", desc: "Her dışa aktarımın imzası, açıklaması ve canlı örneği" },
]

export default function Start() {
  const plain = CODE["plain"]!, counter = CODE["counter"]!, theme = CODE["theme"]!
  return <div class="sc-page">
    <header class="sc-page-head">
      <span class="sc-kicker">İlk Adımlar</span>
      <h1 class="sc-h1">March ile başla</h1>
      <p class="sc-lead">March, sinyallerle çalışan bir arayüz çatısıdır. Bileşen bir kez çalışır; bir değer değişince yalnız onu gösteren DOM düğümü güncellenir, sanal DOM yoktur. Çalışmak için hiçbir pakete ihtiyacı yoktur: bir sayfa onu cdn.marchjs.com'dan yükler. Kurulum, paket yöneticisi ya da derleme aracı gerekmez.</p>
    </header>

    <CodePanel id="tarayicida" title="1. Hiçbir şey kurmadan: MarchIDE" blocks={[]} text={<>
      <p>En hızlı yol tarayıcı. MarchIDE bu sitenin içinde çalışır: düzenleyici, canlı önizleme, testler, konsol ve özellik paneli bir arada. Yazdığın March kodunu tarayıcıda derler ve sonucu hemen gösterir. Bitince sayfayı dışa aktarırsın; çıktı, March'ı CDN'den yükleyen sıradan HTML ve JavaScript dosyalarıdır ve istediğin yerde barındırırsın.</p>
      <p>Bu sitedeki her bileşen sayfası da bir MarchIDE'dir: örneği değiştir, Özellikler panelinden seçenekleri dene, kodun canlı hâlini gör.</p>
    </>}>
      <Grid cols={2} gap={3}>
        <LinkCard href="/ide-live" title="MarchIDE'yi aç" description="Boş bir sayfayla başla, yaz, dışa aktar" />
        <LinkCard href="/buttons/button" title="Bir bileşenle başla" description="Button sayfası: örnekler, seçenekler, canlı kod" />
      </Grid>
    </CodePanel>

    <CodePanel id="cdn" title="2. Tek bir HTML dosyası, CDN'den" blocks={[{ code: HTML_PAGE, lang: "html", label: "index.html" }, { code: plain.tsx, lang: "ts", label: "counter.js" }]} text={<>
      <p>Derleme olmadan da çalışır. March'ın her modülü cdn.marchjs.com'da tarayıcının doğrudan yüklediği bir ES modülüdür; tek bir stil dosyası temayı ve bileşen stillerini getirir. Import map, kodundaki <code>"march"</code> ve <code>"march/ui"</code> adlarını bu adreslere bağlar.</p>
      <p>Derleyici olmayınca March dilinin kısaltmaları da yoktur; aynı bileşen düz JavaScript'le yazılır: <code>signal(0)</code> bir değer tutar, <code>n.set(…)</code> onu değiştirir, <code>h()</code> bir öğe ya da bileşen oluşturur. Çocuk olarak verilen <code>n</code> canlı metindir: değer değişince yalnız o metin güncellenir. Soldaki sayaç tam bu kodla çizildi. <code>latest/</code> en yeni sürümü izler; yayındaki bir sitede sürümü sabitle (<code>https://cdn.marchjs.com/0.3.45/march.js</code>).</p>
    </>}>
      <CounterPlain />
    </CodePanel>

    <CodePanel id="march-dili" title="3. March diliyle aynı bileşen" blocks={[{ code: counter.tsx, lang: "tsx", label: "Counter.tsx" }]} text={<>
      <p>MarchIDE'de (ya da March derleyicisiyle) aynı sayaç daha kısa yazılır. <code>$</code> ile başlayan bir değişken bir sinyaldir: <code>let $n = 0</code> onu oluşturur, <code>$n++</code> günceller, JSX içindeki <code>{"{$n}"}</code> canlı metindir. <code>const $double = $n * 2</code> türetilmiş bir değerdir; <code>$n</code> değişince kendiliğinden yeniden hesaplanır.</p>
      <p>Bileşen fonksiyonu yalnız bir kez çalışır; tıklamada yeniden çalışan bir şey yoktur, yalnız iki <code>strong</code> içindeki metin değişir. Derleyici bu kodu 2. bölümdeki düz JavaScript'in karşılığına çevirir.</p>
    </>}>
      <Counter />
    </CodePanel>

    <CodePanel id="tema" title="4. Bileşenler ve tema" blocks={[{ code: theme.tsx, lang: "tsx", label: "ThemedCards.tsx" }]} text={<>
      <p>March 240'tan fazla hazır bileşenle gelir: düğmeler, formlar, tablolar, grafikler, katmanlar, düzen. Hepsi tasarım tokenlarıyla çizilir, bu yüzden bir tema bütün bileşenleri birlikte değiştirir.</p>
      <p>Bir temayı bütün sayfaya üst çubuktaki menüden uygularsın; <code>m:theme</code> ise yalnız bir bölümü başka bir temada çizer. Soldaki iki kart aynı bileşenlerdir, yalnız temaları farklıdır.</p>
    </>}>
      <ThemedCards />
    </CodePanel>

    <CodePanel id="bagimlilik" title="Bağımlılık yok" blocks={[]} text={<>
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
