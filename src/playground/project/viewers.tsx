// The file viewers of layout: "project", as march-app-ui file types (a plugin): an image (zoom to fit / real size /
// in and out, its size in pixels, a checkerboard under transparency), video and audio with the browser's controls,
// PDF (opened in a tab of its own: the IDE's CSP keeps blob frames out), Markdown (write / preview / side by side, the
// text stays the file's: Ctrl+S saves it), and a hex view for any other binary file (offset, bytes, text; 4 KB pages).
// Text files of any other kind open in the code editor (codeEditorPlugin); these match first by priority.
import { signal, computed, effect, onCleanup, untrack } from "march"
import { IconButton, Segmented, Button, Empty } from "march/ui"
import { Markdown } from "march/forms"
import { Icon, minus, plus, maximize, externalLink, download as downloadIcon, image as imageIcon } from "march/icons"
import { definePlugin, type AppFile } from "march/app-ui"
import { basename, extname } from "march/fs"

const IMAGE = /\.(png|jpe?g|gif|webp|avif|ico|bmp|svg)$/i
const VIDEO = /\.(mp4|webm|mov|ogv)$/i
const AUDIO = /\.(mp3|wav|ogg|m4a|flac|aac)$/i
const PDF = /\.pdf$/i
const MD = /\.(md|markdown)$/i
const TEXT = /\.(tsx?|jsx?|mjs|cjs|css|html?|json|md|markdown|txt|svg|xml|ya?ml|toml|sh|env|gitignore|gitattributes|editorconfig|lock)$|(^|\/)(LICENSE|Dockerfile|Makefile|\.[\w.-]+rc)$/i
const MIME: Record<string, string> = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".pdf": "application/pdf" }

/** A file's bytes as an object URL while its view lives (revoked after). */
function blobUrl(read: () => Promise<Uint8Array>, path: string) {
  const url = signal<string | null>(null), err = signal("")
  let made: string | null = null
  void read().then((b) => { made = URL.createObjectURL(new Blob([b as BlobPart], { type: MIME[extname(path).toLowerCase()] ?? "application/octet-stream" })); url.set(made) }).catch((e: unknown) => err.set(String((e as Error)?.message ?? e)))
  onCleanup(() => { if (made) URL.revokeObjectURL(made) })
  return { url, err }
}
const save = (url: string, name: string): void => { const a = document.createElement("a"); a.href = url; a.download = name; a.click() }

function ImageView(props: { file: AppFile; read: () => Promise<Uint8Array> }) {
  const { url, err } = blobUrl(props.read, props.file.path)
  const zoom = signal<number | "fit">("fit"), size = signal<[number, number] | null>(null)
  const label = computed(() => (zoom() === "fit" ? "Sığdır" : `%${Math.round((zoom() as number) * 100)}`))
  const step = (d: number): void => { const z = untrack(zoom), now = z === "fit" ? 1 : z; zoom.set(Math.min(8, Math.max(0.1, +(now * (d > 0 ? 1.25 : 0.8)).toFixed(3)))) }
  return <div class="pj-viewer pj-img">
    <div class="pj-viewer-bar">
      <span class="m-muted">{() => (size() ? `${size()![0]} × ${size()![1]} px` : "")}</span>
      <span class="pj-fill" />
      <IconButton icon={minus} size="sm" variant="ghost" label="Uzaklaş" onClick={() => step(-1)} />
      <Button size="sm" variant="ghost" onClick={() => zoom.set(untrack(zoom) === "fit" ? 1 : "fit")}>{label}</Button>
      <IconButton icon={plus} size="sm" variant="ghost" label="Yakınlaş" onClick={() => step(1)} />
      <IconButton icon={downloadIcon} size="sm" variant="ghost" label="İndir" disabled={() => !url()} onClick={() => save(url()!, basename(props.file.path))} />
    </div>
    <div class={() => (zoom() === "fit" ? "pj-img-stage is-fit" : "pj-img-stage")} on:wheel={(e: WheelEvent) => { if (e.ctrlKey) { e.preventDefault(); step(-e.deltaY) } }}>
      {() => (err() ? <Empty size="sm" title="Görsel okunamadı">{err()}</Empty> : url()
        ? <img src={url()!} alt={basename(props.file.path)} draggable={false}
            ref={(el: HTMLImageElement) => {
              el.addEventListener("load", () => size.set([el.naturalWidth, el.naturalHeight]))
              // the size through the CSSOM (the CSP refuses style="")
              effect(() => { const z = zoom(), s = size(); for (const [k, i] of [["inline-size", 0], ["block-size", 1]] as const) { if (z === "fit" || !s) el.style.removeProperty(k); else el.style.setProperty(k, `${s[i] * z}px`) } })
            }} />
        : null)}
    </div>
  </div>
}
function MediaView(props: { file: AppFile; read: () => Promise<Uint8Array>; kind: "video" | "audio" }) {
  const { url, err } = blobUrl(props.read, props.file.path)
  const blocked = signal(false)
  return <div class="pj-viewer pj-media">
    {() => (err() ? <Empty size="sm" title="Dosya okunamadı">{err()}</Empty> : !url() ? null : blocked()
      ? <Empty size="sm" icon={imageIcon} title="Bu dosya burada oynatılamıyor" action={<Button size="sm" icon={downloadIcon} onClick={() => save(url()!, basename(props.file.path))}>İndir</Button>}>Tarayıcının güvenlik kuralı (CSP) önizlemede yerel medyayı engelliyor; indirip oynatabilirsin.</Empty>
      : props.kind === "video"
        ? <video src={url()!} controls preload="metadata" on:error={() => blocked.set(true)} />
        : <audio src={url()!} controls preload="metadata" on:error={() => blocked.set(true)} />)}
  </div>
}
function PdfView(props: { file: AppFile; read: () => Promise<Uint8Array> }) {
  const { url, err } = blobUrl(props.read, props.file.path)
  return <div class="pj-viewer pj-pdf">
    <Empty title={basename(props.file.path)} icon={externalLink}
      action={<><Button size="sm" icon={externalLink} disabled={() => !url()} onClick={() => window.open(url()!, "_blank", "noopener")}>Yeni sekmede aç</Button><Button size="sm" variant="ghost" icon={downloadIcon} disabled={() => !url()} onClick={() => save(url()!, basename(props.file.path))}>İndir</Button></>}>
      {() => (err() || "PDF tarayıcının kendi görüntüleyicisinde açılır.")}
    </Empty>
  </div>
}
function MarkdownView(props: { file: AppFile; edit: (file: AppFile) => unknown }) {
  const mode = signal<"code" | "preview" | "split">("split")
  return <div class="pj-viewer pj-md">
    <div class="pj-viewer-bar">
      <Segmented size="sm" value={mode} aria-label="Markdown görünümü" options={[{ value: "code", label: "Kod" }, { value: "split", label: "Yan yana" }, { value: "preview", label: "Önizleme" }]} />
    </div>
    <div class={() => `pj-md-body is-${mode()}`}>
      <div class="pj-md-code">{props.edit(props.file)}</div>
      <div class="pj-md-preview">{() => <Markdown source={props.file.text()} />}</div>
    </div>
  </div>
}
function HexView(props: { file: AppFile; read: () => Promise<Uint8Array> }) {
  const data = signal<Uint8Array | null>(null), page = signal(0)
  void props.read().then((b) => data.set(b))
  const PAGE = 4096
  const rows = computed(() => {
    const d = data(); if (!d) return []
    const out: { off: string; hex: string; text: string }[] = []
    const start = page() * PAGE, end = Math.min(d.length, start + PAGE)
    for (let i = start; i < end; i += 16) {
      const slice = d.subarray(i, Math.min(i + 16, end))
      out.push({ off: i.toString(16).padStart(8, "0"), hex: [...slice].map((b) => b.toString(16).padStart(2, "0")).join(" ").padEnd(47, " "), text: [...slice].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : "·")).join("") })
    }
    return out
  })
  const pages = computed(() => Math.max(1, Math.ceil((data()?.length ?? 0) / PAGE)))
  return <div class="pj-viewer pj-hex">
    <div class="pj-viewer-bar">
      <span class="m-muted">{() => (data() ? `${data()!.length.toLocaleString("tr")} bayt · ikili dosya` : "Okunuyor…")}</span>
      <span class="pj-fill" />
      <IconButton icon={minus} size="sm" variant="ghost" label="Önceki sayfa" disabled={() => page() === 0} onClick={() => page.set(page.peek() - 1)} />
      <span class="m-muted">{() => `${page() + 1} / ${pages()}`}</span>
      <IconButton icon={plus} size="sm" variant="ghost" label="Sonraki sayfa" disabled={() => page() >= pages() - 1} onClick={() => page.set(page.peek() + 1)} />
    </div>
    <div class="pj-hex-body" role="table" aria-label="Onaltılık görünüm">
      {() => rows().map((r) => <div class="pj-hex-row" role="row"><span class="pj-hex-off">{r.off}</span><span class="pj-hex-bytes">{r.hex}</span><span class="pj-hex-text">{r.text}</span></div>)}
    </div>
  </div>
}

/** The viewers as a plugin: `read(path)` gives a file's bytes; `edit(file)` draws the code editor (for Markdown's code side). */
export function viewersPlugin(o: { read: (path: string) => Promise<Uint8Array>; binary: (path: string) => boolean; edit: (file: AppFile) => unknown }) {
  return definePlugin({
    id: "project.viewers", title: "Dosya görüntüleyiciler",
    activate(ctx) {
      const r = (f: AppFile) => () => o.read(f.path)
      ctx.fileType({ id: "image", title: "Görsel", priority: 20, match: (p) => IMAGE.test(p) && !/\.svg$/i.test(p), mount: (f) => <ImageView file={f} read={r(f)} /> })
      // an SVG is text: it opens in the code editor, its picture one click away (Aç › Görsel)
      ctx.fileType({ id: "video", title: "Video", priority: 20, match: VIDEO, mount: (f) => <MediaView file={f} read={r(f)} kind="video" /> })
      ctx.fileType({ id: "audio", title: "Ses", priority: 20, match: AUDIO, mount: (f) => <MediaView file={f} read={r(f)} kind="audio" /> })
      ctx.fileType({ id: "pdf", title: "PDF", priority: 20, match: PDF, mount: (f) => <PdfView file={f} read={r(f)} /> })
      ctx.fileType({ id: "markdown", title: "Markdown", priority: 20, match: MD, mount: (f) => <MarkdownView file={f} edit={o.edit} /> })
      // anything the code editor does not take and that is not text: bytes
      ctx.fileType({ id: "hex", title: "Onaltılık", priority: 5, match: (p) => o.binary(p) && !TEXT.test(p), mount: (f) => <HexView file={f} read={r(f)} /> })
      ctx.fileType({ id: "image-svg", title: "SVG görseli", priority: -1, match: /\.svg$/i, mount: (f) => <ImageView file={f} read={r(f)} /> })
    },
  })
}
export { IMAGE, TEXT, Icon, maximize }
