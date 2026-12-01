// The site's languages. The site is written in Turkish (SOURCE_LANG): every text a visitor reads is looked up in the
// active language with its Turkish text as the key (march.config.js › i18n; lang/<code>.json holds the translations,
// tools/lang.mjs checks them and writes what is downloaded). A first visit opens in the browser's language when the
// site has it, else in DEFAULT_LANG.

/** The language a first visit gets when none of the browser's languages is one of LANGS. */
export const DEFAULT_LANG = "en";
/** The language the site's texts are written in (the keys of lang/<code>.json). */
export const SOURCE_LANG = "tr";
/** The languages the picker offers, in its order (Turkish, the site's own, first): each has a complete lang/<code>.json (tools/lang.mjs check fails otherwise). */
export const LANGS: readonly string[] = ["tr", "en", "zh", "es", "fr", "de", "ja", "pt", "ru", "ko", "it", "hi", "ar"];
