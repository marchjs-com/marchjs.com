// /themes/tokens: March's design tokens on one page (brand colours, colour tokens, the categorical palette, the type
// scale, radius and elevation). Each panel is MarchIDE's "example" layout: the preview and the files (TSX and CSS), the
// code being what the preview builds and draws.
import "./tokens.css";
import { Chip } from "march/ui";
import { Link } from "march/router";
import { CodePanel } from "../code-panel.tsx";
import { ExampleIde } from "../playground/example-ide.tsx";

const BRAND_TSX = `const BRANDS = [
  { id: "orange", name: "Heyecan", role: "Vurgu (primary)", hex: "#F2801F" },
  { id: "blue", name: "Aktivite", role: "Bilgi (info)", hex: "#1D9AD6" },
  { id: "green", name: "Dostluk", role: "Başarı (success)", hex: "#78BE3A" },
  { id: "purple", name: "İletişim", role: "Özel (special)", hex: "#A3338C" },
]

export function BrandColors() {
  return <div class="tk-brands" m:theme="hadi">
    {BRANDS.map((b) => <div class={"tk-brand tk-brand-" + b.id}>
      <div class="tk-brand-fill"><strong>{b.name}</strong><span>{b.hex}</span></div>
      <div class="tk-brand-soft"><strong>{b.role}</strong><code>{"--m-brand-" + b.id}</code></div>
    </div>)}
  </div>
}
`
const BRAND_CSS = `.tk-brands { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--m-space-3); }
.tk-brand { overflow: hidden; border: 1px solid var(--m-border); border-radius: var(--m-radius-3); background: var(--m-surface); }
.tk-brand-fill { display: grid; gap: 4px; padding: var(--m-space-4); }
.tk-brand-fill strong { font-family: var(--m-font-display); font-size: var(--m-text-xl); }
.tk-brand-soft { display: grid; gap: 2px; padding: var(--m-space-3) var(--m-space-4); font-size: var(--m-text-sm); }
.tk-brand-orange .tk-brand-fill { background: var(--m-brand-orange); color: var(--m-on-brand-orange); }
.tk-brand-orange .tk-brand-soft { background: var(--m-brand-orange-soft); color: var(--m-brand-orange-text); }
.tk-brand-blue .tk-brand-fill { background: var(--m-brand-blue); color: var(--m-on-brand-blue); }
.tk-brand-blue .tk-brand-soft { background: var(--m-brand-blue-soft); color: var(--m-brand-blue-text); }
.tk-brand-green .tk-brand-fill { background: var(--m-brand-green); color: var(--m-on-brand-green); }
.tk-brand-green .tk-brand-soft { background: var(--m-brand-green-soft); color: var(--m-brand-green-text); }
.tk-brand-purple .tk-brand-fill { background: var(--m-brand-purple); color: var(--m-on-brand-purple); }
.tk-brand-purple .tk-brand-soft { background: var(--m-brand-purple-soft); color: var(--m-brand-purple-text); }
`
const COLORS_TSX = `const COLORS = [
  ["bg", "Zemin"], ["surface", "Yüzey"], ["surface-2", "Yüzey 2"], ["border", "Çizgi"],
  ["text", "Metin"], ["muted", "İkincil metin"], ["primary", "Vurgu"], ["primary-solid", "Dolu düğme"],
  ["primary-soft", "Yumuşak vurgu"], ["success", "Başarı"], ["warn", "Uyarı"], ["danger", "Tehlike"], ["info", "Bilgi"],
]

export function ColorTokens() {
  return <div class="tk-tokens">
    {COLORS.map(([name, label]) => <div class="tk-token">
      <span class={"tk-swatch tk-swatch-" + name} />
      <span><strong>{label}</strong><code>{"--m-" + name}</code></span>
    </div>)}
  </div>
}
`
const COLORS_CSS = `.tk-tokens { display: grid; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); gap: var(--m-space-3); }
.tk-token { display: flex; align-items: center; gap: var(--m-space-2); font-size: var(--m-text-sm); }
.tk-token code { display: block; color: var(--m-muted); font-size: var(--m-text-xs); }
.tk-swatch { inline-size: 2.25rem; block-size: 2.25rem; flex: none; border-radius: var(--m-radius-2); box-shadow: inset 0 0 0 1px var(--m-border); }
.tk-swatch-bg { background: var(--m-bg); }
.tk-swatch-surface { background: var(--m-surface); }
.tk-swatch-surface-2 { background: var(--m-surface-2); }
.tk-swatch-border { background: var(--m-border); }
.tk-swatch-text { background: var(--m-text); }
.tk-swatch-muted { background: var(--m-muted); }
.tk-swatch-primary { background: var(--m-primary); }
.tk-swatch-primary-solid { background: var(--m-primary-solid); }
.tk-swatch-primary-soft { background: var(--m-primary-soft); }
.tk-swatch-success { background: var(--m-success); }
.tk-swatch-warn { background: var(--m-warn); }
.tk-swatch-danger { background: var(--m-danger); }
.tk-swatch-info { background: var(--m-info); }
`
const PALETTE_TSX = `import { AvatarGroup } from "march/ui"

const PEOPLE = ["Elif Yılmaz", "Mert Demir", "Zeynep Kaya", "Can Arslan", "Ayşe Çelik", "Emre Şahin", "Selin Aydın"]

export function CategoricalPalette() {
  return <div>
    <div class="tk-cats">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <span class={"tk-cat tk-cat-" + i}>{i}</span>)}</div>
    <AvatarGroup names={PEOPLE} max={6} size="md" />
  </div>
}
`
const PALETTE_CSS = `.tk-cats { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; margin-block-end: var(--m-space-4); }
.tk-cat { display: grid; place-items: center; block-size: 2.75rem; border-radius: var(--m-radius-2); color: #fff; font-weight: 700; }
.tk-cat-1 { background: var(--m-cat-1); }
.tk-cat-2 { background: var(--m-cat-2); }
.tk-cat-3 { background: var(--m-cat-3); }
.tk-cat-4 { background: var(--m-cat-4); }
.tk-cat-5 { background: var(--m-cat-5); }
.tk-cat-6 { background: var(--m-cat-6); }
.tk-cat-7 { background: var(--m-cat-7); }
.tk-cat-8 { background: var(--m-cat-8); }
`
const TYPE_TSX = `export function TypeScale() {
  return <div class="tk-type">
    <p class="tk-t-display">Hadi başlayalım</p>
    <p class="tk-t-3xl">Başlık 3XL · 32</p>
    <p class="tk-t-2xl">Başlık 2XL · 24</p>
    <p class="tk-t-xl">Başlık XL · 20</p>
    <p class="tk-t-lg">Gövde büyük · 16</p>
    <p class="tk-t-md">Gövde · 14 — Pijamalı hasta yağız şoföre çabucak güvendi.</p>
    <p class="tk-t-sm">Küçük · 13 — ı İ ğ Ğ ş Ş ç Ç ö Ö ü Ü</p>
  </div>
}
`
const TYPE_CSS = `.tk-type p { margin: 0 0 .375rem; }
.tk-t-display { font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: var(--m-text-4xl); line-height: 1.05; }
.tk-t-3xl { font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: var(--m-text-3xl); }
.tk-t-2xl { font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: var(--m-text-2xl); }
.tk-t-xl { font-family: var(--m-font-display); font-weight: var(--m-display-weight); font-size: var(--m-text-xl); }
.tk-t-lg { font-size: var(--m-text-lg); }
.tk-t-md { font-size: var(--m-text-md); }
.tk-t-sm { font-size: var(--m-text-sm); color: var(--m-muted); }
`
const ELEVATION_TSX = `export function RadiusElevation() {
  return <div class="tk-boxes">
    {[1, 2, 3, 4].map((i) => <div class={"tk-box tk-box-" + i}>
      <span>{"radius-" + i}</span>
      <span>{"shadow-" + i}</span>
    </div>)}
  </div>
}
`
const ELEVATION_CSS = `.tk-boxes { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--m-space-3); }
.tk-box { display: grid; align-content: end; gap: 2px; block-size: 6rem; padding: var(--m-space-3); background: var(--m-surface); border: 1px solid var(--m-border); font-size: var(--m-text-xs); }
.tk-box-1 { border-radius: var(--m-radius-1); box-shadow: var(--m-shadow-1); }
.tk-box-2 { border-radius: var(--m-radius-2); box-shadow: var(--m-shadow-2); }
.tk-box-3 { border-radius: var(--m-radius-3); box-shadow: var(--m-shadow-3); }
.tk-box-4 { border-radius: var(--m-radius-4); box-shadow: var(--m-shadow-4); }
`

/** The panels: their anchor (the old /themes/<slug> pages open at theirs) and title. */
export const TOKEN_PANELS = [
  { id: "marka-renkleri", old: "brand-colors", title: "Marka renkleri" },
  { id: "renk-tokenlari", old: "color-tokens", title: "Renk tokenları" },
  { id: "kategorik-palet", old: "palette", title: "Kategorik palet" },
  { id: "yazi-olcegi", old: "type-scale", title: "Yazı ölçeği" },
  { id: "yaricap-yukselti", old: "radius-elevation", title: "Yarıçap ve yükselti" },
] as const

export default function TokensPage(props: { at?: string }) {
  // an old page's address (/themes/brand-colors…) opens this page at its panel
  if (props.at) queueMicrotask(() => document.getElementById(props.at!)?.scrollIntoView({ block: "start" }))
  const [brand, colors, palette, type, elevation] = TOKEN_PANELS
  return <div>
    <nav class="tk-jump" aria-label="Bölümler">
      {TOKEN_PANELS.map((p) => <Link href={`#${p.id}`}><Chip size="sm">{p.title}</Chip></Link>)}
    </nav>
    <CodePanel id={brand.id} title={brand.title} text={<>
      <p>HADİ Sosyal'ın dört resmi rengi: Heyecan (turuncu), Aktivite (mavi), Dostluk (yeşil) ve İletişim (mor). Her renk dört token olarak gelir: dolu zemin <code>--m-brand-orange</code>, açık zemin <code>--m-brand-orange-soft</code>, dolu zeminin üstündeki yazı <code>--m-on-brand-orange</code> ve metin olarak kullanılan ton <code>--m-brand-orange-text</code>.</p>
      <p>Dolu zeminin yazı rengi okunurluk kuralıyla seçilir: beyaz en az 2,6:1 kontrast veriyorsa beyaz, vermiyorsa koyu. Metin tonu, açık zeminde AA (4,5:1) tutturana dek koyulaştırılır. Anlamsal tokenlar bu renklere bağlıdır: vurgu (primary) turuncu, bilgi (info) mavi, başarı (success) yeşil, özel (special) mor. Örnek <code>data-m-theme="hadi"</code> ile HADİ temasında çizilir; seçili tema ne olursa olsun marka renkleri burada görünür.</p>
    </>}><ExampleIde label="BrandColors" files={[{ name: "BrandColors.tsx", code: BRAND_TSX }, { name: "brand.css", code: BRAND_CSS }]} /></CodePanel>
    <CodePanel id={colors.id} title={colors.title} text={<>
      <p>Bileşenler renkleri doğrudan değil anlamıyla okur: <code>--m-bg</code> sayfa zemini, <code>--m-surface</code> kart ve paneller, <code>--m-border</code> çizgiler, <code>--m-text</code> ve <code>--m-muted</code> yazı, <code>--m-primary</code> vurgu, <code>--m-success</code> / <code>--m-warn</code> / <code>--m-danger</code> / <code>--m-info</code> durumlar.</p>
      <p>Değerler etkin temadan gelir ve açık / koyu görünümde kendiliğinden değişir; üst çubuktan tema ya da görünüm değiştir, kutucuklar ve yanındaki kod aynı kalırken renkler değişir. Kendi stilinde de aynı tokenları kullan (<code>background: var(--m-surface)</code>): bileşenlerinle birlikte temaya uyar.</p>
    </>}><ExampleIde label="ColorTokens" files={[{ name: "ColorTokens.tsx", code: COLORS_TSX }, { name: "colors.css", code: COLORS_CSS }]} /></CodePanel>
    <CodePanel id={palette.id} title={palette.title} text={<>
      <p>Anlamı olmayan ama birbirinden ayrılması gereken şeyler için sekiz renk: grafik serileri, avatar zeminleri, etiketler. <code>--m-cat-1</code> … <code>--m-cat-8</code> her temada kendi paletiyle gelir ve sırası korunur, böylece "ilk seri" her temada ilk renktir.</p>
      <p>Grafik bileşenleri ve AvatarGroup bu paleti kendiliğinden kullanır: aşağıdaki avatarların renkleri addan seçilen bir kategori rengidir, aynı ad her zaman aynı renkle çizilir.</p>
    </>}><ExampleIde label="CategoricalPalette" files={[{ name: "CategoricalPalette.tsx", code: PALETTE_TSX }, { name: "palette.css", code: PALETTE_CSS }]} /></CodePanel>
    <CodePanel id={type.id} title={type.title} text={<>
      <p>Yazı tipleri temadan gelir: gövde <code>--m-font</code>, başlıklar <code>--m-font-display</code> ve başlık kalınlığı <code>--m-display-weight</code> (HADİ: Figtree ve Bricolage Grotesque). Boyutlar <code>--m-text-xs</code>'ten <code>--m-text-4xl</code>'e uzanan sabit bir ölçektir; bileşenler hep bu adımlardan birini kullanır.</p>
      <p>Türkçe harflerin hepsi (ı İ ğ Ğ ş Ş ç Ç ö Ö ü Ü) iki yazı tipinde de çizilir. Kendi metninde de bu ölçeği kullan: <code>sx</code> ile <code>{"text: \"lg\""}</code> ya da CSS'te <code>font-size: var(--m-text-lg)</code>.</p>
    </>}><ExampleIde label="TypeScale" files={[{ name: "TypeScale.tsx", code: TYPE_TSX }, { name: "type.css", code: TYPE_CSS }]} /></CodePanel>
    <CodePanel id={elevation.id} title={elevation.title} text={<>
      <p>Köşe yarıçapı temanın tek bir değerinden türer: <code>--m-radius-1</code> … <code>--m-radius-4</code> küçükten büyüğe dört adım; tema yarıçapını değiştirince bütün bileşenlerin köşeleri birlikte değişir. Gölgeler <code>--m-shadow-1</code> … <code>--m-shadow-4</code>: düğmeden açılır pencereye, yüzeyin ne kadar yukarıda durduğunu anlatır.</p>
      <p>Koyu görünümde gölge görünmez olacağından gölgeler ince bir açık halkaya dönüşür; görünümü değiştirip kutulara bak. <code>sx</code> ile <code>{"radius: 2"}</code> ve <code>{"shadow: 1"}</code> aynı tokenları verir.</p>
    </>}><ExampleIde label="RadiusElevation" files={[{ name: "RadiusElevation.tsx", code: ELEVATION_TSX }, { name: "elevation.css", code: ELEVATION_CSS }]} /></CodePanel>
  </div>
}
