// The explorer's and the tabs' file-type icons: one March icon and a colour token per kind of file, by name first
// (march.project.json, README, .gitignore…), then by extension. Folders have their own (open / closed).
import { folder, fileText, code, braces, image, film, music, book, settings, gitBranch, packageBox, palette, globe, hash, lock, terminal, files, sparkles, type IconProp } from "march/icons"
import { basename, extname } from "march/fs"
import { t } from "march"

export interface FileKind { icon: IconProp; tone: string; label: string }
const K = (icon: IconProp, tone: string, label: string): FileKind => ({ icon, tone, label })
/** A kind whose name is in the page language (read when shown, so a language change reaches it). */
const KT = (icon: IconProp, tone: string, label: () => string): FileKind => ({ icon, tone, get label() { return label() } })
const BY_NAME: Record<string, FileKind> = {
  "march.project.json": K(packageBox, "brand-purple", "March Project"),
  "package.json": K(packageBox, "success", "package"),
  "readme.md": K(book, "info", "readme"),
  ".gitignore": K(gitBranch, "muted", "git"),
  ".gitattributes": K(gitBranch, "muted", "git"),
  "license": K(lock, "warning", "license"),
  ".env": K(lock, "warning", "env"),
  "dockerfile": K(terminal, "info", "docker"),
}
const BY_EXT: Record<string, FileKind> = {
  ".tsx": K(code, "info", "TSX"), ".ts": K(code, "info", "TypeScript"), ".jsx": K(code, "warning", "JSX"), ".js": K(code, "warning", "JavaScript"),
  ".mjs": K(code, "warning", "JavaScript"), ".json": K(braces, "warning", "JSON"), ".css": K(palette, "brand-purple", "CSS"),
  ".html": K(globe, "danger", "HTML"), ".md": K(fileText, "info", "Markdown"), ".txt": K(fileText, "muted", "text"),
  ".svg": K(image, "success", "SVG"), ".png": K(image, "success", "image"), ".jpg": K(image, "success", "image"), ".jpeg": K(image, "success", "image"),
  ".gif": K(image, "success", "image"), ".webp": K(image, "success", "image"), ".avif": K(image, "success", "image"), ".ico": K(image, "success", "image"),
  ".mp4": K(film, "danger", "video"), ".webm": K(film, "danger", "video"), ".mov": K(film, "danger", "video"),
  ".mp3": K(music, "brand-purple", "audio"), ".wav": K(music, "brand-purple", "audio"), ".ogg": K(music, "brand-purple", "audio"), ".m4a": K(music, "brand-purple", "audio"),
  ".pdf": K(book, "danger", "PDF"), ".zip": K(files, "muted", "zip"), ".sh": K(terminal, "success", "shell"),
  ".yml": K(settings, "muted", "YAML"), ".yaml": K(settings, "muted", "YAML"), ".toml": K(settings, "muted", "TOML"),
  ".lock": K(lock, "muted", "lock"), ".woff2": K(hash, "muted", "font"), ".ttf": K(hash, "muted", "font"),
}
// the kinds march/editors opens visually ("x.theme.json"): by their double ending
const BY_KIND: [RegExp, FileKind][] = [
  [/\.theme\.json$/, KT(palette, "brand-purple", () => t`Tema`)], [/\.palette\.json$/, KT(palette, "brand-purple", () => t`Palet`)],
  [/\.(anim|easing)\.json$/, KT(sparkles, "info", () => t`Animasyon`)], [/\.flow\.json$/, KT(gitBranch, "info", () => t`Akış`)],
  [/\.i18n\.json$/, KT(globe, "info", () => t`Çeviri`)], [/(^|\/)openapi\.json$|\.api\.json$/, K(braces, "success", "OpenAPI")],
  [/\.(srt|vtt|lrc)$/, KT(film, "brand-purple", () => t`Altyazı`)], [/\.led\.json$/, K(hash, "danger", "LED")],
  [/\.chart\.json$/, KT(hash, "success", () => t`Grafik`)], [/\.mock\.json$/, KT(files, "warning", () => t`Örnek veri`)],
  [/\.editor\.json$/, KT(settings, "brand-purple", () => t`Form düzenleyici`)], [/\.(seo|routes|db|icons)\.json$/, KT(settings, "info", () => t`Form`)],
]
const OTHER = K(fileText, "muted", "file")
export const FOLDER = K(folder, "warning", "folder")

/** The kind of a file: its icon, colour and a short name ("TSX", "image"). */
export function kindOf(path: string): FileKind {
  const name = basename(path).toLowerCase()
  if (BY_NAME[name]) return BY_NAME[name]!
  if (name.startsWith(".env")) return BY_NAME[".env"]!
  if (/\.test\.[jt]sx?$/.test(name)) return K(code, "success", "test")
  if (name.endsWith(".d.ts")) return K(code, "muted", "types")
  for (const [re, k] of BY_KIND) if (re.test(name)) return k
  return BY_EXT[extname(name)] ?? OTHER
}
