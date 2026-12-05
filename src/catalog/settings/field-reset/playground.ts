import { definePlayground } from "../../spec.ts";

interface Values { size: string; motion: string; undo: boolean; reserve: boolean }

export default definePlayground<Values>({
  options: [
    // defaultValue is required: the IDE's bare component starts away from its default, so the button shows
    { key: "size", label: "Boyut (size)", default: "xs", options: ["xs", "sm", "md"], toCode: { xs: null },
      toProps: (v) => ({ size: v, value: "night", defaultValue: "sepia", label: "Tema", options: [{ value: "sepia", label: "Sepya" }, { value: "night", label: "Gece" }] }) },
    { key: "motion", label: "Dönüş (motion)", default: "spin", options: [{ value: "spin", label: "döner" }, { value: "none", label: "hareketsiz" }], toCode: { spin: null } },
    { key: "undo", label: "Geri al bildirimi (undo)", default: false },
    { key: "reserve", label: "Gizliyken yerini korur (reserve)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$theme}", defaultValue: "\"sepia\"", label: "\"Tema\"", options: "{themes}" } },
});
