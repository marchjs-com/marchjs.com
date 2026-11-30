// The file types of layout: "project" besides code (a march-app-ui plugin, registered at start): which file opens in
// which view (image, video, audio, PDF, Markdown, hex). The views themselves (viewers.tsx) load with the other late
// panels the first time a file of theirs opens (late.tsx). Text files of any other kind open in the code editor
// (codeEditorPlugin); these match first by priority.
import { h } from "march"
import { definePlugin, type AppFile } from "march/app-ui"
import { lateView, type Late } from "./late.tsx"

/** A view of the late module, drawn once it is there. */
const show = (pick: (m: Late) => unknown, props: object): unknown => lateView((m) => h(pick(m) as never, props as never))()

export const IMAGE = /\.(png|jpe?g|gif|webp|avif|ico|bmp|svg)$/i
const VIDEO = /\.(mp4|webm|mov|ogv)$/i
const AUDIO = /\.(mp3|wav|ogg|m4a|flac|aac)$/i
const PDF = /\.pdf$/i
const MD = /\.(md|markdown)$/i
export const TEXT = /\.(tsx?|jsx?|mjs|cjs|css|html?|json|md|markdown|txt|svg|xml|ya?ml|toml|sh|env|gitignore|gitattributes|editorconfig|lock)$|(^|\/)(LICENSE|Dockerfile|Makefile|\.[\w.-]+rc)$/i

/** The viewers as a plugin: `read(path)` gives a file's bytes; `edit(file)` draws the code editor (for Markdown's code side). */
export function viewersPlugin(o: { read: (path: string) => Promise<Uint8Array>; binary: (path: string) => boolean; edit: (file: AppFile) => unknown }) {
  return definePlugin({
    id: "project.viewers", title: "Dosya görüntüleyiciler",
    activate(ctx) {
      const r = (f: AppFile) => () => o.read(f.path)
      ctx.fileType({ id: "image", title: "Görsel", priority: 20, match: (p) => IMAGE.test(p) && !/\.svg$/i.test(p), mount: (f) => show((m) => m.ImageView, { file: f, read: r(f) }) })
      // an SVG is text: it opens in the code editor, its picture one click away (Aç › Görsel)
      ctx.fileType({ id: "video", title: "Video", priority: 20, match: VIDEO, mount: (f) => show((m) => m.MediaView, { file: f, read: r(f), kind: "video" }) })
      ctx.fileType({ id: "audio", title: "Ses", priority: 20, match: AUDIO, mount: (f) => show((m) => m.MediaView, { file: f, read: r(f), kind: "audio" }) })
      ctx.fileType({ id: "pdf", title: "PDF", priority: 20, match: PDF, mount: (f) => show((m) => m.PdfView, { file: f, read: r(f) }) })
      ctx.fileType({ id: "markdown", title: "Markdown", priority: 20, match: MD, mount: (f) => show((m) => m.MarkdownView, { file: f, edit: o.edit }) })
      // anything the code editor does not take and that is not text: bytes
      ctx.fileType({ id: "hex", title: "Onaltılık", priority: 5, match: (p) => o.binary(p) && !TEXT.test(p), mount: (f) => show((m) => m.HexView, { file: f, read: r(f) }) })
      ctx.fileType({ id: "image-svg", title: "SVG görseli", priority: -1, match: /\.svg$/i, mount: (f) => show((m) => m.ImageView, { file: f, read: r(f) }) })
    },
  })
}
