// The realistic scenarios, in page order. A scenario lives in its own folder: <id>/def.ts (data, step plan, DOM
// check, an honest description) and one app per library; ./<library>.ts files register the apps.
import type { Scenario } from "./core.ts"
import { ticker } from "./ticker/def.ts"
import tree from "./tree/def.ts"
import derived from "./derived/def.ts"
import theme from "./theme/def.ts"
import rank from "./rank/def.ts"
import todo from "./todo/def.ts"
import hover from "./hover/def.ts"
import counters from "./counters/def.ts"
import store from "./store/def.ts"
import deep from "./deep/def.ts"
import grid from "./grid/def.ts"
import startup from "./startup/def.ts"

export const SCENARIOS: Scenario[] = [ticker as Scenario, tree as Scenario, derived as Scenario, counters as Scenario, theme as Scenario, hover as Scenario, store as Scenario, deep as Scenario, grid as Scenario, startup as Scenario, rank as Scenario, todo as Scenario]
export const scenarioById = (id: string): Scenario | undefined => SCENARIOS.find((s) => s.id === id)
