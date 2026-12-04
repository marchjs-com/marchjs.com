// Showcase stage for ModeDial: the mode row under the drawn viewfinder; tap a label, swipe the row or use the arrow
// keys: the active mode slides to the middle and the stage says which one it is. Every option reaches a prop.
import { ModeDial } from "march/components/capture/mode-dial"
import { finder, FRAME } from "../stage.ts"

export const code = `<ModeDial value={$mode} onChange={(m) => $mode = m}
  options={[{ value: "photo", label: "Fotoğraf" }, { value: "video", label: "Video" }, { value: "portrait", label: "Portre" }]} />`

export interface ModeDialValues { set: string; dot: boolean; label: string; motion: boolean }

const SETS: Record<string, { value: string; label: string }[]> = {
  camera: [{ value: "slow", label: "Ağır çekim" }, { value: "video", label: "Video" }, { value: "photo", label: "Fotoğraf" }, { value: "portrait", label: "Portre" }, { value: "pano", label: "Panorama" }],
  story: [{ value: "hold", label: "Hikâye" }, { value: "photo", label: "Fotoğraf" }, { value: "video", label: "Video" }],
}

export default function ModeDialDemo(props: { values: ModeDialValues }) {
  let $mode = "photo"
  const pic = finder("studio")
  return <div style={FRAME}>
    {pic}
    <div style={{ position: "absolute", insetInline: "0", insetBlockEnd: "0", padding: "1.5rem 0 1rem", background: "linear-gradient(transparent, rgb(0 0 0 / .55))", color: "#fff" }}>
      {() => {
        const v = props.values
        return <ModeDial value={() => $mode} options={SETS[v.set] ?? SETS.camera!} onChange={(m: string) => { $mode = m }} dot={v.dot} label={v.label || undefined} motion={v.motion ? undefined : false} />
      }}
    </div>
    <div style={{ position: "absolute", insetBlockStart: "1rem", insetInlineStart: "1rem", color: "#fff", fontWeight: "700" }}>{() => (SETS[props.values.set] ?? SETS.camera!).find((o) => o.value === $mode)?.label ?? ""}</div>
  </div>
}
