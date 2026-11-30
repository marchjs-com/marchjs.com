import { t } from "march";
import "march/css/themes.css"; // the gallery shows every theme at once (other pages load themes on demand)
// Themes and tokens: each theme scoped with real components (data-m-theme); color, type, radius and shadow tokens.
import { Button, Badge, Chip, Toggle, Progress, Avatar, setColorTheme, colorTheme, ThemeSwatch } from "march/ui";
import { THEMES } from "march/theme";
import { check } from "march/icons";
import { Demo } from "../demo.tsx";
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/themes.ts";
import { ComponentDemo } from "../component-demo.tsx";
import { lazy } from "march/lazy";

// the tokens page (its own chunk and stylesheet)
const TokensView = lazy(() => import("./tokens.tsx"))
const OLD_TOKEN_PAGES: Record<string, string> = { "brand-colors": "marka-renkleri", "color-tokens": "renk-tokenlari", "palette": "kategorik-palet", "type-scale": "yazi-olcegi", "radius-elevation": "yaricap-yukselti" }

function MiniApp(props: { id: string; name: string; desc: string }) {
  let $on = true
  return <article class={() => (colorTheme() === props.id ? "sc-mini is-active" : "sc-mini")} data-m-theme={props.id}>
    <header class="sc-mini-head">
      <ThemeSwatch id={props.id} />
      <div><strong class="sc-mini-name">{props.name}</strong><span class="sc-mini-desc">{props.desc}</span></div>
    </header>
    <div class="sc-mini-body">
      <div class="sc-row"><Avatar name="Elif Yılmaz" size="sm" /><span class="sc-mini-text">Haftalık özet hazır</span>{() => <Badge tone={$on ? "success" : "neutral"} dot>{$on ? "Canlı" : "Durdu"}</Badge>}</div>
      <Progress value={68} label="Hedef" showValue size="sm" />
      <div class="sc-row"><Chip tone="primary" size="sm">Tasarım</Chip><Chip size="sm">Ürün</Chip><Toggle bind:value={$on} aria-label="Canlı yayın" /></div>
      <div class="sc-row">
        <Button variant="primary" size="sm" icon={colorTheme() === props.id ? check : undefined} on:click={() => setColorTheme(props.id)}>{() => (colorTheme() === props.id ? "Seçili" : "Bu temayı kullan")}</Button>
        <Button size="sm" variant="ghost">Önizle</Button>
      </div>
    </div>
  </article>
}

export default function Themes(props: { params?: { rest?: string } }) {
  // the five token pages were merged into /themes/tokens: an old address opens it at its panel
  const rest = props.params?.rest ?? ""
  const old = OLD_TOKEN_PAGES[rest.split("/")[0] ?? ""]
  const tokenAt = (): string | undefined => old
  const params = old ? { rest: "tokens" } : props.params
  const RENDER: Record<string, () => unknown> = {
    "presets": () => <Demo wide title="Hazır temalar" desc="Her kart kendi temasıyla çizildi (data-m-theme kapsamı). Seçtiğin tema bütün vitrine uygulanır; açık/koyu üst çubuktan."
    code={`import { setColorTheme, ThemePicker } from "march/ui"
setColorTheme("neon")          // <html data-m-theme="neon">
<ThemePicker />                 // top bar: theme + light/dark/system
<section data-m-theme="night">…</section>   // only this section uses Night Blue`}>
    <div class="sc-mini-grid">{THEMES.map((th) => <MiniApp id={th.id} name={t(th.name)} desc={t(th.description ?? "")} />)}</div>
  </Demo>,
    "theme-menu": () => <ComponentDemo folder="composite/theme-menu" title="ThemeMenu: tek menüde görünüm" desc="Karmaşık bileşen: açık / koyu / sistem, renk teması ve vurgu rengi tek açılır menüde; bölümler ThemePicker ve AccentPicker ile aynı. Parçaları aşağıdaki satırda." />,
    "theme-editor": () => <ComponentDemo folder="composite/theme-editor" title="Kendi temanı yaz"
    desc="Tema düzenleyici: hazır bir temadan ya da sıfırdan başla; açık ve koyu kip için her renk tokenı, ton ölçeği ve WCAG kontrast denetimi; yazı, biçim ve hareket tokenları. Önizleme yalnız bu kartta çizilir; istersen bütün vitrine uygula. Çıktı defineTheme kodu, CSS ve JSON; paylaşım bağlantısı ve tema seçiciye ekleme." />,
    "tokens": () => <TokensView at={tokenAt()} />,
  }
  return <Hub section="/themes" topics={TOPICS} kicker="Temel" title="Temalar ve tokenlar" lead="Bir tema yaklaşık 25 renk, iki yazı tipi ve bir yarıçaptır; gerisi (yüzeyler, hover, yumuşak tonlar, gölgeler) color-mix ile türetilir. Tema değişimi tek bir özniteliktir; satır içi stil yok. Varsayılan tema HADİ Sosyal'in markası." render={RENDER} params={params} />
}
