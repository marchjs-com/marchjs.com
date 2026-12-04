import { definePlayground } from "../../spec.ts";
import { COURSE, type CoursePlayerValues } from "./demo.tsx";

const part = (key: keyof CoursePlayerValues & string, label: string) => ({ key, label, default: true, prop: "parts", toCode: { true: null, false: `{{ ${key}: false }}` } });

// every option writes a prop of CoursePlayer; the raw component in MarchIDE gets the demo course
export default definePlayground<CoursePlayerValues>({
  options: [
    { key: "view", label: "İlk görünüm (view)", default: "lessons", kind: "segmented", options: [{ value: "lessons", label: "dersler" }, { value: "notes", label: "notlar" }, { value: "transcript", label: "döküm" }],
      toCode: { lessons: null }, toProps: (v) => ({ sections: COURSE, view: v }) },
    { key: "completed", label: "Tamamlanmış ders (completed)", default: true, toCode: { true: '{["l1"]}', false: null }, toProp: (v) => (v ? ["l1"] : []) },
    { key: "autoNext", label: "Sonraki derse geç (autoNext)", default: true, toCode: { true: null, false: "{false}" } },
    part("lessons", "Dersler (parts.lessons)"),
    part("notes", "Notlar (parts.notes)"),
    part("transcript", "Döküm (parts.transcript)"),
    part("progress", "Kurs çubuğu (parts.progress)"),
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});
