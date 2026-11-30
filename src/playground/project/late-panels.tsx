// What late.tsx loads on first use: the panels and views of layout: "project" that are not on screen at the start.
import { lib, type LateLib } from "./late-lib.ts"
/** Hands the late panels the layout's functions they use (late-lib.ts). */
export const useLib = (l: LateLib): void => { Object.assign(lib, l) }
export { SearchPanel } from "./search.tsx"
export { projectShell } from "./terminal.ts"
export { createPackages } from "./packages-panel.tsx"
export { packagesPlugin, sizesOf } from "./packages.ts"
// shared with layout: component (which imports them itself): the languages, the build output, the problems list,
// the quick pick and the AI reference
export { createLanguages } from "../languages.tsx"
export { openBuildOutput } from "../output.tsx"
export { ProblemsPanel } from "../problems-panel.tsx"
export { QuickPick } from "../quick-pick.tsx"
export { aiSystem, aiReference } from "../ai-reference.ts"
export { DiffView, ConflictBar, exportZip, share, checkHooks, openLocal, OutlinePanel, changesFrom } from "./late-tools.tsx"
// design mode (march/designer, with its canvas and palette)
export { installDesigner } from "./designer.tsx"
