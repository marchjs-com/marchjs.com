// Showcase stage for FocusReticle: tap anywhere on the drawn viewfinder: the square lands there, settles and fades; the
// sun slider beside it sets the exposure (the picture brightens). Every option reaches a prop.
import { FocusReticle, tapPoint } from "march/components/capture/focus-reticle"
import { finder, FRAME } from "../stage.ts"

export const code = `<div class="viewfinder" onClick={(e) => $at = tapPoint(e, view)}>
  <video … /><FocusReticle at={$at} exposure={$ev} onExposure={(v) => $ev = v} />
</div>`

export interface FocusReticleValues { exposure: boolean; locked: boolean; hideAfter: number; size: number; color: string; lockLabel: string; motion: boolean }

export default function FocusReticleDemo(props: { values: FocusReticleValues }) {
  let $at: { x: number; y: number } | null = { x: 0.5, y: 0.45 }
  let $ev = 0
  let view: HTMLElement | null = null
  const pic = finder("studio")
  return <div class="sc-col" style={{ width: "100%" }}>
    <div style={{ ...FRAME, cursor: "crosshair" }} data-audit-try ref={(el: HTMLElement) => { view = el }} onClick={(e: MouseEvent) => { if (view) $at = { ...tapPoint(e, view) } }}>
      <div style={{ position: "absolute", inset: "0", filter: `brightness(${1 + $ev * 0.3})` }}>{pic}</div>
      {() => {
        const v = props.values
        return <FocusReticle at={() => $at} locked={v.locked} hideAfter={v.hideAfter} size={v.size} color={(v.color || undefined) as never} lockLabel={v.lockLabel || false}
          exposure={v.exposure ? () => $ev : undefined} onExposure={v.exposure ? (x: number) => { $ev = x } : undefined} motion={v.motion ? undefined : false} />
      }}
    </div>
    <p class="sc-strip-label">Görüntüye dokunun; güneşi yukarı ya da aşağı sürükleyin.</p>
  </div>
}
