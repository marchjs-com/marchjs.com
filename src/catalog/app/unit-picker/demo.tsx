// Showcase stage for UnitPicker (and CurrencyPicker, its twin for currencies): a recipe card from a cooking app. Pick
// the unit of the flour, the oven's temperature scale or the price's currency: the symbol on the button rolls to the
// new one and the amount is told converted. Every option is read.
import { UnitPicker, CurrencyPicker, convert } from "march/components/app/unit-picker";
import { NumberInput } from "march/components/forms/number-input";

export const code = `<UnitPicker bind:value={$unit} dimension="length" amount={$distance} />
<UnitPicker bind:value={$unit} dimension={["mass", "volume"]} system="auto" view="inline" />
<CurrencyPicker bind:value={$currency} amount={$price} currencies={["TRY", "EUR", "USD", "GBP"]} />`

type V = { kind: string; dimension: string; system: string; view: string; conversions: boolean; amount: boolean; search: string; size: string; motion: string };

const DIMS: Record<string, string | string[] | undefined> = { all: undefined, cooking: ["mass", "volume", "temperature"], length: "length", data: "data" }

export default function UnitPickerDemo(props: { values: V }) {
  let $unit: string | null = "g"
  let $amount = 250
  let $currency: string | null = "TRY"
  return <div class="sc-stage" sx={{ flex: ["col", "center"], gap: 3 }}>
    <div class="sc-row sc-row-center">
      <NumberInput value={$amount} setValue={(n: number | null) => { $amount = n ?? 0 }} ariaLabel="Miktar" min={0} />
      {() => {
        const v = props.values
        const motion = v.motion === "off" ? false : v.motion === "on" ? true : (v.motion as "fade")
        return v.kind === "currency"
          ? <CurrencyPicker value={$currency} setValue={(c: string | null) => { $currency = c }} view={v.view as "button"} search={v.search === "auto" ? "auto" : v.search === "on"}
              amount={v.amount ? () => $amount : undefined} size={v.size as "md"} motion={motion} currencies={["TRY", "EUR", "USD", "GBP", "CHF", "JPY", "AZN", "SAR", "AED", "KZT"]} />
          : <UnitPicker value={$unit} setValue={(u: string | null) => { $unit = u }} view={v.view as "button"} search={v.search === "auto" ? "auto" : v.search === "on"}
              dimension={DIMS[v.dimension] as "length"} system={v.system as "both"} conversions={v.conversions}
              amount={v.amount ? () => $amount : undefined} size={v.size as "md"} motion={motion} />
      }}
    </div>
    <span sx={{ color: "muted", text: "sm" }}>{() => (props.values.kind === "currency"
      ? `Fiyat: ${$amount} ${$currency ?? ""}`
      : $unit === "g" || $unit === "kg" || $unit === "oz" || $unit === "lb" ? `Un: ${$amount} ${$unit} = ${Math.round(convert($amount, $unit, "g"))} g` : `Seçilen birim: ${$unit ?? "—"}`)}</span>
  </div>
}
