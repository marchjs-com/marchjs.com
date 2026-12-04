// Showcase stage for QrCode: a ticket code with the Playground options; "Yeni bilet" changes the value so the wave
// reveal (and the fade of the old code) is seen.
import { QrCode } from "march/components/data/qr-code";
import { Button } from "march/ui";
import type { ColorToken } from "march/theme";

export const code = `<QrCode value="https://hadi.app/t/TCK-7Q2X" logo="/logo.svg" shape="rounded" eyes="rounded" caption="Kapıda okut" />`

type Values = { value: string; shape: string; eyes: string; color: string; logo: boolean; background: string; ecc: string; motion: boolean }

const newId = (): string => "TCK-" + Math.random().toString(36).slice(2, 6).toUpperCase()

export default function QrCodeDemo(props: { values: Values }) {
  let $id = newId()
  const logo = <b>H</b> as Node
  return <div class="sc-col" style={{ alignItems: "center", gap: "0.75rem" }}>
    {() => {
      const v = props.values
      // the value reads $id itself: a new ticket keeps the same QrCode, so the old code fades out and the new one reveals
      return <QrCode value={() => `${v.value}${v.value.endsWith("/") ? "" : "/"}${$id}`} shape={v.shape as "square"} eyes={v.eyes as "square"}
        color={v.color === "text" ? undefined : v.color as ColorToken} logo={v.logo ? logo : false} background={v.background as "paper"}
        ecc={v.ecc === "auto" ? undefined : v.ecc as "M"} motion={v.motion} caption={() => $id} size={200} />
    }}
    <Button size="sm" variant="secondary" data-audit-try on:click={() => $id = newId()}>Yeni bilet</Button>
  </div>
}
