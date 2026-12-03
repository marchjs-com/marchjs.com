// Showcase stage for ToolRail: the side of a photo editor. The rail takes every option; the stage beside it shows the
// active tool. Keys C, A, F, B pick the tools from anywhere on the page (not while typing).
import { ToolRail } from "march/components/photo/tool-rail"
import type { ToolRailItem } from "march/components/photo/tool-rail"
import { crop, sliders, sun, undo, minimize } from "march/icons"

export const code = `const TOOLS = [
  { id: "crop", label: "Kırp", icon: crop, shortcut: "c" },
  { id: "adjust", label: "Ayarla", icon: sliders, shortcut: "a" },
  { id: "filters", label: "Filtreler", icon: sun, shortcut: "f", badge: "Yeni" },
]
<ToolRail tools={TOOLS} bind:value={$tool} />`

type V = { tools: string; orientation: "vertical" | "horizontal"; labelMode: "hide" | "show" | "hover"; size: "sm" | "md" | "lg"; indicator: boolean; shortcuts: boolean; motion: boolean; label: string }

const TOOLS: ToolRailItem[] = [
  { id: "crop", label: "Kırp", icon: crop, shortcut: "c" },
  { id: "adjust", label: "Ayarla", icon: sliders, shortcut: "a" },
  { id: "filters", label: "Filtreler", icon: sun, shortcut: "f", badge: "Yeni" },
  { id: "resize", label: "Boyut", icon: minimize, shortcut: "b" },
  { id: "history", label: "Geçmiş", icon: undo, badge: 3, disabled: true },
]
const HINTS: Record<string, string> = { crop: "Çerçeveyi sürükle, oranı seç.", adjust: "Işık, renk ve ayrıntı kaydırıcıları.", filters: "Hazır görünümler, gücüyle birlikte.", resize: "Dışa aktarma boyutu ve biçimi." }

export default function ToolRailDemo(props: { values: V }) {
  let $tool = "adjust"
  return <div class="sc-col">
    {() => {
      const v = props.values
      return <div sx={{ flex: v.orientation === "horizontal" ? "col" : ["row"], gap: 3 }}>
        <ToolRail tools={TOOLS.slice(0, Number(v.tools) || TOOLS.length)} bind:value={$tool} orientation={v.orientation} labelMode={v.labelMode} size={v.size}
          indicator={v.indicator} shortcuts={v.shortcuts} motion={v.motion} label={v.label} />
        <div style={{ flex: "1", minHeight: "8rem", padding: "1rem", borderRadius: "12px", background: "var(--m-surface-2)" }}>
          <strong>{TOOLS.find((t) => t.id === $tool)?.label as string}</strong>
          <p>{HINTS[$tool] ?? ""}</p>
        </div>
      </div>
    }}
  </div>
}
