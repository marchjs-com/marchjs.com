// type-only import: the spec is plain data (its page imports it without the shared component chunk)
import type { PlaygroundSpec } from "../../spec.ts";

interface Values { file: string; side: boolean; inspector: boolean; devices: boolean; motion: boolean }

const spec: PlaygroundSpec<Values> = {
  options: [
    { key: "file", label: "Başlangıç dosyası", default: "landing", options: [{ value: "landing", label: "tanıtım sayfası" }, { value: "form", label: "form" }, { value: "empty", label: "boş sayfa" }] },
    { key: "side", label: "Palet ve katmanlar (side)", default: true },
    { key: "inspector", label: "Denetçi (inspector)", default: true },
    { key: "devices", label: "Cihaz seçici (devices)", default: true },
    { key: "motion", label: "Hareket (motion)", default: true },
  ],
};
export default spec;
