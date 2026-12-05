import { definePlayground } from "../../spec.ts";

type V = { min: number; max: number; sortable: boolean; duplicable: boolean; removable: boolean; motion: string; disabled: boolean }

export default definePlayground<V>({
  options: [
    // template and the row function are required: the bare component in MarchIDE gets a one-field row
    { key: "min", label: "En az (min)", default: 1, options: [0, 1, 2], toCode: (v) => (v ? `{${v}}` : null),
      toProps: (v) => ({ min: v, template: { name: "" }, value: [{ name: "Ayşe" }], children: (row: () => { name: string }) => row().name || "—" }) },
    { key: "max", label: "En çok (max; 0 = sınırsız)", default: 5, options: [0, 3, 5, 8], toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "sortable", label: "Sıralama: tutamak ve oklar (sortable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "duplicable", label: "Çoğalt düğmesi (duplicable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "removable", label: "Kaldır düğmesi (removable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Satır hareketi (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }],
      toCode: { rise: null, fade: '"fade"', none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
    { key: "disabled", label: "Kilitli (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { "bind:value": "{$guests}", template: "{() => ({ name: \"\", email: \"\" })}" }, children: "{(row, set) => <TextInput value={row().name} onChange={(name) => set({ name })} />}" },
});
