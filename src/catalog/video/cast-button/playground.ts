import { definePlayground } from "../../spec.ts";
import type { CastButtonValues } from "./demo.tsx";

// every option writes a prop of CastButton
export default definePlayground<CastButtonValues>({
  options: [
    { key: "hideWhenUnavailable", label: "Desteklenmezse gizle (hideWhenUnavailable)", default: false, toCode: { true: null, false: "{false}" } },
    { key: "label", label: "Söylenen ad (label)", default: "", kind: "text", toCode: (v) => (v ? `"${v}"` : null), toProp: (v) => (v || undefined) },
  ],
});
