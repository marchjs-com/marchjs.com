// What the late panels (late-panels.tsx) use of the layout's own code, handed over when they load (late.tsx) instead
// of imported: an import would make that code a chunk of its own shared by the layout and the late module, which the
// packer then folds into a chunk the site's pages load. Types are imported (they cost nothing).
import type { kindOf } from "./file-icons.ts"
import type { isBinaryPath, readLf } from "./model.ts"
import type { fromDisk, toDisk } from "./text.ts"
import type { validName, resolveVersion, typesOf, sizesOf } from "./packages.ts"

export interface LateLib {
  kindOf: typeof kindOf; isBinaryPath: typeof isBinaryPath; readLf: typeof readLf; fromDisk: typeof fromDisk; toDisk: typeof toDisk
  validName: typeof validName; resolveVersion: typeof resolveVersion; typesOf: typeof typesOf; sizesOf: typeof sizesOf
}
/** Filled by late.tsx before the late module is used. */
export const lib = {} as LateLib
