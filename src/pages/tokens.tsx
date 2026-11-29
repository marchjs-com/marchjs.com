// /themes/tokens: March's design tokens on one page (brand colours, colour tokens, the categorical palette, the type
// scale, radius and elevation). Each panel is the live result with its code right beside it; that code is cut from this
// file and tokens.css by tools/gen-token-code.mjs (the // <code:id> marks), so it is always the code that draws the panel.
import "./tokens.css";
import { CodeView, Chip } from "march/ui";
import { Link } from "march/router";
import { TOKEN_CODE } from "./tokens-code.gen.ts";
// <code:palette>
import { AvatarGroup } from "march/ui";
// </code:palette>

// <code:brand>
const BRANDS = [
  { id: "orange", name: "Heyecan", role: "Vurgu (primary)", hex: "#F2801F" },
  { id: "blue", name: "Aktivite", role: "Bilgi (info)", hex: "#1D9AD6" },
  { id: "green", name: "Dostluk", role: "Başarı (success)", hex: "#78BE3A" },
  { id: "purple", name: "İletişim", role: "Özel (special)", hex: "#A3338C" },
]

export function BrandColors() {
  return <div class="tk-brands" data-m-theme="hadi">
    {BRANDS.map((b) => <div class={"tk-brand tk-brand-" + b.id}>
      <div class="tk-brand-fill"><strong>{b.name}</strong><span>{b.hex}</span></div>
      <div class="tk-brand-soft"><strong>{b.role}</strong><code>{"--m-brand-" + b.id}</code></div>
    </div>)}
  </div>
}
// </code:brand>

// <code:colors>
const COLORS = [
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
// </code:colors>

// <code:palette>
const PEOPLE = ["Elif Yılmaz", "Mert Demir", "Zeynep Kaya", "Can Arslan", "Ayşe Çelik", "Emre Şahin", "Selin Aydın"]

export function CategoricalPalette() {
  return <div>
    <div class="tk-cats">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <span class={"tk-cat tk-cat-" + i}>{i}</span>)}</div>
    <AvatarGroup names={PEOPLE} max={6} size="md" />
  </div>
}
// </code:palette>

// <code:type>
export function TypeScale() {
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
// </code:type>

// <code:elevation>
export function RadiusElevation() {
  return <div class="tk-boxes">
    {[1, 2, 3, 4].map((i) => <div class={"tk-box tk-box-" + i}>
      <span>{"radius-" + i}</span>
      <span>{"shadow-" + i}</span>
    </div>)}
  </div>
}
// </code:elevation>

/** One panel: the title and a detailed explanation, the live result, and right beside it its TSX and CSS in colour. */
function TokenPanel(props: { id: string; code: string; title: string; children: unknown; text: unknown }) {
  const code = TOKEN_CODE[props.code]!
  return <section class="tk-panel" id={props.id}>
    <header class="tk-head"><h2>{props.title}</h2>{props.text}</header>
    <div class="tk-live">{props.children}</div>
    <div class="tk-code">
      <CodeView code={code.tsx} lang="tsx" copy label={`${props.title}: TSX`} />
      <CodeView code={code.css} lang="css" copy label={`${props.title}: CSS`} />
    </div>
  </section>
}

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
    <TokenPanel id={brand.id} code="brand" title={brand.title} text={<>
      <p>HADİ Sosyal'ın dört resmi rengi: Heyecan (turuncu), Aktivite (mavi), Dostluk (yeşil) ve İletişim (mor); uygulamadaki <code>hadi_colors.dart</code> ile birebir aynı değerler. Her renk dört token olarak gelir: dolu zemin <code>--m-brand-orange</code>, açık zemin <code>--m-brand-orange-soft</code>, dolu zeminin üstündeki yazı <code>--m-on-brand-orange</code> ve metin olarak kullanılan ton <code>--m-brand-orange-text</code>.</p>
      <p>Dolu zeminin yazı rengi okunurluk kuralıyla seçilir: beyaz en az 2,6:1 kontrast veriyorsa beyaz, vermiyorsa koyu. Metin tonu, açık zeminde AA (4,5:1) tutturana dek koyulaştırılır. Anlamsal tokenlar bu renklere bağlıdır: vurgu (primary) turuncu, bilgi (info) mavi, başarı (success) yeşil, özel (special) mor. Örnek <code>data-m-theme="hadi"</code> ile HADİ temasında çizilir; seçili tema ne olursa olsun marka renkleri burada görünür.</p>
    </>}><BrandColors /></TokenPanel>
    <TokenPanel id={colors.id} code="colors" title={colors.title} text={<>
      <p>Bileşenler renkleri doğrudan değil anlamıyla okur: <code>--m-bg</code> sayfa zemini, <code>--m-surface</code> kart ve paneller, <code>--m-border</code> çizgiler, <code>--m-text</code> ve <code>--m-muted</code> yazı, <code>--m-primary</code> vurgu, <code>--m-success</code> / <code>--m-warn</code> / <code>--m-danger</code> / <code>--m-info</code> durumlar.</p>
      <p>Değerler etkin temadan gelir ve açık / koyu görünümde kendiliğinden değişir; üst çubuktan tema ya da görünüm değiştir, kutucuklar ve yanındaki kod aynı kalırken renkler değişir. Kendi stilinde de aynı tokenları kullan (<code>background: var(--m-surface)</code>): bileşenlerinle birlikte temaya uyar.</p>
    </>}><ColorTokens /></TokenPanel>
    <TokenPanel id={palette.id} code="palette" title={palette.title} text={<>
      <p>Anlamı olmayan ama birbirinden ayrılması gereken şeyler için sekiz renk: grafik serileri, avatar zeminleri, etiketler. <code>--m-cat-1</code> … <code>--m-cat-8</code> her temada kendi paletiyle gelir ve sırası korunur, böylece "ilk seri" her temada ilk renktir.</p>
      <p>Grafik bileşenleri ve AvatarGroup bu paleti kendiliğinden kullanır: aşağıdaki avatarların renkleri addan seçilen bir kategori rengidir, aynı ad her zaman aynı renkle çizilir.</p>
    </>}><CategoricalPalette /></TokenPanel>
    <TokenPanel id={type.id} code="type" title={type.title} text={<>
      <p>Yazı tipleri temadan gelir: gövde <code>--m-font</code>, başlıklar <code>--m-font-display</code> ve başlık kalınlığı <code>--m-display-weight</code> (HADİ: Figtree ve Bricolage Grotesque). Boyutlar <code>--m-text-xs</code>'ten <code>--m-text-4xl</code>'e uzanan sabit bir ölçektir; bileşenler hep bu adımlardan birini kullanır.</p>
      <p>Türkçe harflerin hepsi (ı İ ğ Ğ ş Ş ç Ç ö Ö ü Ü) iki yazı tipinde de çizilir. Kendi metninde de bu ölçeği kullan: <code>sx</code> ile <code>{"text: \"lg\""}</code> ya da CSS'te <code>font-size: var(--m-text-lg)</code>.</p>
    </>}><TypeScale /></TokenPanel>
    <TokenPanel id={elevation.id} code="elevation" title={elevation.title} text={<>
      <p>Köşe yarıçapı temanın tek bir değerinden türer: <code>--m-radius-1</code> … <code>--m-radius-4</code> küçükten büyüğe dört adım; tema yarıçapını değiştirince bütün bileşenlerin köşeleri birlikte değişir. Gölgeler <code>--m-shadow-1</code> … <code>--m-shadow-4</code>: düğmeden açılır pencereye, yüzeyin ne kadar yukarıda durduğunu anlatır.</p>
      <p>Koyu görünümde gölge görünmez olacağından gölgeler ince bir açık halkaya dönüşür; görünümü değiştirip kutulara bak. <code>sx</code> ile <code>{"radius: 2"}</code> ve <code>{"shadow: 1"}</code> aynı tokenları verir.</p>
    </>}><RadiusElevation /></TokenPanel>
  </div>
}
