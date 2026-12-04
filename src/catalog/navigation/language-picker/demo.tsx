// Showcase stage for LanguagePicker: the picker over a small greeting that is written in the picked language, so a
// choice is seen at once. The stage registers its own messages (en, tr, de, ar) and leaves the page's language as it
// was when it closes; it never remembers the choice (persist off) and does not detect on its own (auto off), so the
// demo cannot change the site's language behind your back.
import { LanguagePicker } from "march/components/navigation/language-picker";
import { locale, setLocale, messages, t, onCleanup, untrack } from "march";

export const code = `<LanguagePicker />                                         // top bar: globe + "TR", the languages the app has
<LanguagePicker languages={["en", "tr", "de", "ar"]} default="en" trigger="name" />
<LanguagePicker variant="list" names="native" />          // footer: a row of links in their own language
<LanguagePicker variant="select" persist="my-app-locale" />
<LanguagePicker variant="search" languages={allLanguages} recent={3} />  // many languages: a search, yours and recent ones on top`

// the stage's own texts, one per language (registered once; the page's own packs are untouched)
messages("tr", { "sc.langpick.hello": "Merhaba! Bu metin seçtiğin dilde." })
messages("de", { "sc.langpick.hello": "Hallo! Dieser Text ist in der gewählten Sprache." })
messages("ar", { "sc.langpick.hello": "مرحبًا! هذا النص باللغة التي اخترتها." })
messages("en", { "sc.langpick.hello": "Hello! This text is in the language you picked." })

const FLAGS: Record<string, string> = { en: "🇬🇧", tr: "🇹🇷", de: "🇩🇪", ar: "🇸🇦" }

interface Values { variant: string; recent: number; trigger: string; names: string; order: string; flags: boolean; size: string; placement: string; icon: boolean; label: string }

export default function LanguagePickerDemo(props: { values: Values }) {
  const prev = untrack(locale)
  onCleanup(() => { if (untrack(locale) !== prev) void setLocale(prev) })
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      const codes = v.variant === "search" ? ["en", "tr", "de", "ar", "fr", "es", "it", "ja", "ko", "zh", "ru", "az"] : ["en", "tr", "de", "ar"]
      const languages = codes.map((code) => ({ code, flag: FLAGS[code] }))
      return <LanguagePicker languages={languages} auto={false} persist={false} variant={v.variant as "menu"} trigger={v.trigger as "code"}
        names={v.names as "both"} order={v.order as "given"} flags={v.flags} size={v.size as "md"} placement={v.placement as "bottom-end"}
        icon={v.icon ? undefined : false} label={v.label || undefined} recent={v.recent} />
    }}
    <p class="sc-demo-call" lang={() => locale()} dir="auto">{() => t("sc.langpick.hello")}</p>
    <p class="sc-demo-call">{() => `locale(): ${locale()} · <html lang>: ${document.documentElement.getAttribute("lang") ?? "—"}`}</p>
  </div>
}
