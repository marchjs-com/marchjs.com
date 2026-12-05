import { definePlayground } from "../../spec.ts";

interface Values { view: string; preview: boolean }

const zip = (): Uint8Array => {
  // a one-file stored zip for the IDE's bare component
  const enc = new TextEncoder(), name = enc.encode("not.txt"), raw = enc.encode("Merhaba")
  const le = (n: number, w: number) => { const a = new Uint8Array(w); for (let i = 0; i < w; i++) a[i] = (n >>> (8 * i)) & 255; return a }
  const local = [le(0x04034b50, 4), le(20, 2), le(0, 2), le(0, 2), le(0, 2), le(0x5b85, 2), le(0, 4), le(raw.length, 4), le(raw.length, 4), le(name.length, 2), le(0, 2), name, raw]
  const lsize = local.reduce((s, p) => s + p.length, 0)
  const central = [le(0x02014b50, 4), le(20, 2), le(20, 2), le(0, 2), le(0, 2), le(0, 2), le(0x5b85, 2), le(0, 4), le(raw.length, 4), le(raw.length, 4), le(name.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(0, 4), name]
  const csize = central.reduce((s, p) => s + p.length, 0)
  const all = [...local, ...central, le(0x06054b50, 4), le(0, 2), le(0, 2), le(1, 2), le(1, 2), le(csize, 4), le(lsize, 4), le(0, 2)]
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0))
  let at = 0
  for (const p of all) { out.set(p, at); at += p.length }
  return out
}

export default definePlayground<Values>({
  options: [
    { key: "view", label: "Görünüm (view)", default: "list", options: [{ value: "list", label: "liste" }, { value: "grid", label: "kutucuk" }], toCode: { list: null },
      toProps: (v) => ({ view: v, src: zip(), name: "arşiv.zip" }) },
    { key: "preview", label: "Dosyayı önizle (preview)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { src: "{$file}" } },
});
