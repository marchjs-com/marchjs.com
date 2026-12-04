// Showcase stage for ViewfinderGrid: composition guides over the drawn viewfinder; switching the kind fades the new
// lines in. Every option reaches a prop.
import { ViewfinderGrid } from "march/components/capture/viewfinder-grid"
import { finder, FRAME } from "../stage.ts"

export const code = `<div class="viewfinder"><video … /><ViewfinderGrid kind="thirds" /></div>`

export interface ViewfinderGridValues { kind: string; opacity: number; color: string; motion: boolean }

export default function ViewfinderGridDemo(props: { values: ViewfinderGridValues }) {
  const pic = finder("street")
  return <div style={FRAME}>
    {pic}
    <ViewfinderGrid kind={() => props.values.kind as "thirds"} opacity={() => props.values.opacity / 100} color={() => (props.values.color || undefined) as never}
      motion={() => (props.values.motion ? undefined : false)} />
  </div>
}
