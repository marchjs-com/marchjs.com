// Showcase stage for ImageEditor: a phone-like profile / post editor on a sample photo (drawn in code) for the
// Playground values (playground.ts); Done hands back the encoded file, shown beside it with its type, pixel size and
// file size. A changed option builds a fresh editor (steps, aspect and shape are read when it is made).
import { ImageEditor, formatFileSize, type ImageEditorState, type EditorTool } from "march/components/photo/image-editor";
import { Picture } from "march/components/media/picture";
import { Button } from "march/components/actions/button";
import { samplePhoto, type SampleId } from "march/image/samples";
import { TOOLS, type ImageEditorValues } from "./playground.ts";

const photos = new Map<string, ReturnType<typeof samplePhoto>>();
const photo = (id: string) => { let c = photos.get(id); if (!c) { c = samplePhoto((id || "portrait") as SampleId, 1000); photos.set(id, c); } return c; };
const TYPE_NAMES: Record<string, string> = { "image/jpeg": "JPEG", "image/webp": "WebP", "image/png": "PNG" };

interface Result { url: string; type: string; bytes: number; width: number; height: number; round: boolean; look: string | null; steps: number }

/** Pixel size of an encoded image (for the result line). */
const measure = (blob: Blob): Promise<{ width: number; height: number }> => createImageBitmap(blob)
  .then((b) => { const size = { width: b.width, height: b.height }; b.close(); return size; }, () => ({ width: 0, height: 0 }));

export default function ImageEditorDemo(props: { values: ImageEditorValues }) {
  let $result: Result | null = null
  const finish = async (blob: Blob, ops: unknown[], state: ImageEditorState, round: boolean) => {
    const url = URL.createObjectURL(blob)
    const { width, height } = await measure(blob)
    if ($result) URL.revokeObjectURL($result.url)
    $result = { url, type: blob.type, bytes: blob.size, width, height, round, look: state.look, steps: ops.length }
  }
  return <div class="sc-ed-split">
    <div style={{ display: "grid", justifyItems: "center", padding: "14px 10px 18px", borderRadius: "36px", maxWidth: "25rem", width: "100%", justifySelf: "center",
      background: "linear-gradient(160deg, #1d1f27, #0b0c10)", boxShadow: "0 30px 60px -28px rgba(10, 12, 20, 0.75), inset 0 0 0 1px rgba(255, 255, 255, 0.08)" }}>
      <div aria-hidden="true" style={{ width: "5.5rem", height: "0.4rem", borderRadius: "999px", background: "rgba(255, 255, 255, 0.16)", marginBottom: "10px" }} />
      {() => {
        const v = props.values
        const round = v.shape === "circle" && (TOOLS[v.tools] ?? TOOLS.all!).includes("crop")
        return <ImageEditor
          src={photo(v.photo)}
          tools={TOOLS[v.tools]}
          start={v.start as EditorTool}
          aspect={v.aspect === "free" || round ? undefined : Number(v.aspect)}
          shape={round ? "circle" : "rect"}
          size={v.size}
          motion={v.motion}
          output={v.output === "image/jpeg" ? undefined : { type: v.output as "image/webp" }}
          alt="Örnek fotoğraf"
          onDone={(blob, ops, state) => { void finish(blob, ops, state, round) }} />
      }}
    </div>
    <div sx={{ flex: "col", gap: 3 }} style={{ alignSelf: "center", minWidth: 0 }}>
      {() => {
        const r = $result
        if (!r) return <p class="m-muted">Kırp, bir görünüm seç, ışığı ayarla ve <b>Bitti</b>'ye bas: kaydedilen dosya burada, boyutuyla görünür. Fotoğrafa basılı tutunca aslı, Ctrl+Z ile geri al.</p>
        return <>
          <div style={{ alignSelf: "center", width: r.round ? "11rem" : "100%", maxWidth: "22rem", overflow: "hidden", borderRadius: r.round ? "50%" : "18px",
            backgroundImage: "repeating-conic-gradient(var(--m-surface-2) 0% 25%, var(--m-surface) 0% 50%)", backgroundSize: "16px 16px",
            boxShadow: "0 16px 36px -20px rgba(0, 0, 0, 0.55)" }}>
            <Picture src={r.url} alt="Düzenlenmiş fotoğraf" width={r.width || undefined} height={r.height || undefined} loading="eager" />
          </div>
          <p sx={{ text: "center" }}>
            <b>{formatFileSize(r.bytes, "tr")}</b>{` · ${TYPE_NAMES[r.type] ?? r.type} · ${r.width}×${r.height} px · ${r.look ? `görünüm: ${r.look}` : "görünüm yok"} · ${r.steps} işlem`}
          </p>
          <div sx={{ flex: ["row", "center"] }}>
            <Button variant="ghost" size="sm" on:click={() => { URL.revokeObjectURL(r.url); $result = null }}>Temizle</Button>
          </div>
        </>
      }}
    </div>
  </div>
}
