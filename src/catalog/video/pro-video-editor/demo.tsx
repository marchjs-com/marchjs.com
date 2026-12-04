// Showcase stage for ProVideoEditor: a short documentary made in code from the site's own media (three shots on V1, the
// song on A1, bins with folders, a subclip and a smart collection). Open a shot from Bins into Source, mark in / out
// and Insert at the playhead; select a clip for Speed (ramps, freeze, reverse) and Color (temperature, lift, gamma,
// gain…); Trim shows the cut at the playhead. Every edit is one undo step. The Effects panel lists the march/vfx
// filters imported here. Every option reaches a prop; a changed option builds a fresh editor.
import { ProVideoEditor } from "march/components/video/pro-video-editor"
import { onCleanup } from "march"
import { studio } from "march/studio/core"
import { vfxEffects, vfxEffectList } from "march/studio/vfx"
import "march/vfx/filters/vhs"
import "march/vfx/filters/film-8mm"
import { editProject } from "../edit-data.ts"

export const code = `<ProVideoEditor project={documentary} effects={{ list: vfxEffectList, render: vfxEffects() }} encoder={webCodecsEncoder}
  onReady={(api) => api.loadSource("m-day")} />
<ProVideoEditor studio={s} color={false} trim={false} badges={false} panel="source" labels={{ bins: "Kitaplık" }} />`

export interface ProVideoEditorValues {
  panel: string; bins: boolean; source: boolean; speed: boolean; color: boolean; trim: boolean; badges: boolean; effects: boolean
  media: boolean; text: boolean; inspector: boolean; topBar: boolean; motion: boolean
}

function Stage(props: { v: ProVideoEditorValues }) {
  const v = props.v
  const s = studio(editProject())
  s.select("c-waves")
  s.setPlayhead(4)
  const fx = vfxEffects({ quality: 0.75 })
  onCleanup(() => fx.dispose())
  return <ProVideoEditor studio={s} effects={v.effects ? { list: vfxEffectList, render: fx } : false} panel={v.panel}
    bins={v.bins} source={v.source} speed={v.speed} color={v.color} trim={v.trim} badges={v.badges}
    media={v.media} text={v.text} inspector={v.inspector} topBar={v.topBar} motion={v.motion}
    onReady={(api) => { if (v.source) api.loadSource("m-day", { in: 8, out: 10 }); api.setPanel(v.panel) }} />
}

export default function ProVideoEditorDemo(props: { values: ProVideoEditorValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}
