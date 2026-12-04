// Showcase stage for CodecSupport: this very device's codec matrix. Every option rebuilds the matrix (the probe is
// cached, so the cells pop in again at once); "Öncelik" switches the ribbon between the smallest files (AV1 → VP9 →
// H.264) and the widest compatibility (H.264 first).
import { CodecSupport, type CodecColumn } from "march/components/library/codec-support";

export const code = `<CodecSupport />                                         // probes this device (cached)
<CodecSupport filter="video" best="record" prefer={["h264"]} />
<CodecSupport columns={["play", "record"]} copy={false} motion={false} />`

type V = { filter: string; best: string; prefer: string; columns: string; copy: boolean; refresh: boolean; codecStrings: boolean; motion: boolean; picker: boolean }

const COLS: Record<string, CodecColumn[]> = { all: ["play", "decode", "encode", "record"], playback: ["play", "decode"], making: ["encode", "record"] }

export default function CodecSupportDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return <CodecSupport
        filter={v.filter as "all"}
        best={v.best === "off" ? false : v.best as "encode"}
        prefer={v.prefer === "compat" ? ["h264"] : undefined}
        columns={COLS[v.columns]}
        copy={v.copy} refresh={v.refresh} codecStrings={v.codecStrings} picker={v.picker}
        motion={v.motion} />
    }}
  </div>
}
