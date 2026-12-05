import { definePlayground } from "../../spec.ts";

interface Values { code: string; layout: string; dim: boolean; lineNumbers: boolean; motion: boolean }

const STEPS = [{ lines: "1", title: "İçe aktar" }, { lines: "3-5", title: "Durum" }, { lines: "6", title: "Görünüm" }];
const SAMPLE = "import { Button } from \"march/ui\"\n\nexport function Counter() {\n  let $count = 0\n  return <Button on:click={() => $count++}>{$count}</Button>\n}";

export default definePlayground<Values>({
  options: [
    // code and steps are required: the IDE's bare component gets a small sample and three steps
    { key: "code", label: "Kod (code)", default: "", kind: "text", toCode: () => "{source}",
      toProps: (v) => ({ code: (v as string) || SAMPLE, steps: STEPS }) },
    { key: "layout", label: "Yerleşim (layout)", default: "stacked", options: [{ value: "split", label: "yan yana" }, { value: "stacked", label: "üst üste" }, { value: "auto", label: "otomatik" }], toCode: { split: null } },
    { key: "dim", label: "Diğer satırları soluklaştır (dim)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "lineNumbers", label: "Satır numaraları (lineNumbers)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { lang: "\"tsx\"", steps: "{steps}" } },
});
