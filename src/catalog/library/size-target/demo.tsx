// Showcase stage for SizeTarget: a self-made sample is loaded (a canvas-painted photo or a 4-second canvas-recorded
// clip), the target, speed, parts and motion follow the Playground. "Kitaplığa kaydet" goes to a small in-memory
// library whose count is shown under the stage.
import { effect, untrack } from "march";
import { SizeTarget } from "march/components/library/size-target";
import { samplePhoto, sampleClip } from "./samples.ts";

export const code = `<SizeTarget />                                              // drop a file, pick a target, Compress
<SizeTarget file={photo} target="chat-image" library={mediaLibrary()} onDone={(r) => send(r.blob)} />
<SizeTarget file={clip} target="messaging" prefer="speed" compare={false} />`

type V = { sample: string; target: string; customMb: number; prefer: string; maxWidth: number; compare: boolean; download: boolean; library: boolean; motion: boolean }

const cache: Record<string, Promise<File | null>> = {}
const load = (k: string): Promise<File | null> => (cache[k] ??= k === "clip" ? sampleClip() : samplePhoto())

export default function SizeTargetDemo(props: { values: V }) {
  let $file: File | null = null
  let $saved = 0
  let $loading = false
  const library = { add: async () => { $saved = $saved + 1 } }
  const pick = (k: string) => {
    if (k === "none") { $file = null; return }
    $loading = true
    void load(k).then((f) => { $file = f; $loading = false })
  }
  effect(() => { const s = props.values.sample; untrack(() => pick(s)) })
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return <SizeTarget
        file={$file}
        target={v.target}
        customBytes={Math.round(v.customMb * 1_000_000)}
        prefer={v.prefer as "quality"}
        maxWidth={v.maxWidth || undefined}
        compare={v.compare} download={v.download}
        library={v.library ? library : undefined}
        motion={v.motion} />
    }}
    <p class="sc-demo-call">{$loading ? "Örnek hazırlanıyor…" : `Kitaplıkta ${$saved} dosya`}</p>
  </div>
}
