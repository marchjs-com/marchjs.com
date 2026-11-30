// The parts of layout: "project" that are not on screen when a project opens (Search, Terminal, Paketler, the file
// viewers): one lazy module (late-panels.tsx), loaded the first time one of them is shown. The layout's first chunk
// stays under the site's part budget (25 KB gzip); the module is past the 10 KB minimum chunk size, so it stays apart.
import { signal, untrack } from "march"
import { Spinner } from "march/ui"
import { kindOf } from "./file-icons.ts"
import { isBinaryPath, readLf } from "./model.ts"
import { fromDisk, toDisk } from "./text.ts"
import { validName, resolveVersion, typesOf, sizesOf } from "./packages.ts"

export type Late = typeof import("./late-panels.tsx")
let loading: Promise<Late> | null = null
/** The late panels' module (loaded once; a failed load is tried again next time). */
export const late = (): Promise<Late> => (loading ??= import("./late-panels.tsx").then((m) => { m.useLib({ kindOf, isBinaryPath, readLf, fromDisk, toDisk, validName, resolveVersion, typesOf, sizesOf }); return m }).catch((e: unknown) => { loading = null; throw e }))

/** A view drawn from the late module: a spinner while it loads, its error if it cannot. */
export function lateView(render: (m: Late) => unknown): () => unknown {
  return () => {
    const mod = signal<Late | null>(null), err = signal("")
    void late().then((m) => mod.set(m), (e: unknown) => err.set(String((e as Error)?.message ?? e)))
    return <div class="pj-late">{() => {
      const m = mod()
      if (m) return untrack(() => render(m))
      return err() ? <p class="pj-late-error" role="alert">Yüklenemedi: {err()}</p> : <span class="pj-late-wait"><Spinner size="sm" label="Yükleniyor" /></span>
    }}</div>
  }
}
