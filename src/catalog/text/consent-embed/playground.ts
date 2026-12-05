import { definePlayground } from "../../spec.ts";

interface Values { title: string; source: string; consent: string; aspect: string; notice: boolean; motion: boolean }

const POLL = "embed/poll.html";

export default definePlayground<Values>({
  options: [
    // src and title are required: the IDE's bare component gets them too
    { key: "source", prop: "src", label: "Kaynak (src)", default: "poll", options: [{ value: "poll", label: "sitenin sayfası" }, { value: "blocked", label: "izin verilmeyen sunucu" }],
      toCode: (v) => JSON.stringify(v === "blocked" ? "https://www.openstreetmap.org/export/embed.html" : `/${POLL}`),
      toProp: (v) => (v === "blocked" ? "https://www.openstreetmap.org/export/embed.html" : new URL(`../${POLL}`, globalThis.location?.href ?? "https://marchjs.com/").href) },
    { key: "title", label: "Başlık (title)", default: "Bir sonraki buluşma nerede olsun?", kind: "text" },
    { key: "consent", label: "İzin (consent)", default: "ask", options: [{ value: "ask", label: "her seferinde" }, { value: "remember", label: "hatırla" }, { value: "always", label: "zaten var" }], toCode: { ask: null } },
    { key: "aspect", label: "Oran (aspect)", default: "1.7778", options: [{ value: "1.7778", label: "16:9" }, { value: "1.3333", label: "4:3" }, { value: "1", label: "1:1" }],
      toCode: { "1.7778": null, "1.3333": "{4 / 3}", "1": "{1}" }, toProp: (v) => Number(v) },
    { key: "notice", label: "Uyarı (notice)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});
