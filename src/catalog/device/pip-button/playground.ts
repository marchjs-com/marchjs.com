import { definePlayground } from "../../spec.ts";

interface Values { unsupported: string; variant: string }

export default definePlayground<Values>({
  options: [
    // video is required: the IDE's bare component gets none (it shows the disabled state)
    { key: "unsupported", label: "Desteklenmeyince (unsupported)", default: "disable", options: [{ value: "disable", label: "kapalı" }, { value: "hide", label: "gizli" }], toCode: { disable: null },
      toProps: (v) => ({ unsupported: v, video: null }) },
    { key: "variant", label: "Görünüm (variant)", default: "secondary", options: [{ value: "ghost", label: "sade" }, { value: "secondary", label: "ikincil" }, { value: "primary", label: "birincil" }], toCode: { ghost: null } },
  ],
  code: { props: { video: "{() => videoEl}" } },
});
