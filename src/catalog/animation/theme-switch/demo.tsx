// Showcase stage for ThemeSwitch: switch the card between day and night; the new look grows as a circle from the
// switch (or drips, sprays…). "Bu kart" keeps the change in the card (value / onChange); "tüm sayfa" switches the
// site's own theme. The options change the look, the wave's shape and the scope.
import { ThemeSwitch } from "march/components/animation/theme-switch"
import { Card } from "march/ui"

export const code = `<ThemeSwitch />
<ThemeSwitch variant="icon" shape="drip" />`

type V = { variant: string; shape: string; scope: string }

export default function ThemeSwitchDemo(props: { values: V }) {
  let $mode: "light" | "dark" = "light"
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      const own = v.scope === "card"
      return <Card m:theme={own && $mode === "dark" ? "night" : undefined}>
        <div sx={{ flex: "row", gap: 3, p: 3 }} style={{ alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <strong>Gece okuma</strong>
            <p sx={{ text: "sm", color: "muted" }}>{() => (own ? ($mode === "dark" ? "Kart gece modunda" : "Kart gündüz modunda") : "Tüm sitenin teması değişir")}</p>
          </div>
          <ThemeSwitch variant={v.variant === "icon" ? "icon" : "switch"} shape={v.shape as "circle"}
            value={own ? () => $mode : undefined} onChange={own ? (m: "light" | "dark") => { $mode = m } : undefined} />
        </div>
      </Card>
    }}
  </div>
}
