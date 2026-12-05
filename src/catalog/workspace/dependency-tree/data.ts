// Sample dependencies of the DependencyTree card (playground.ts gives them to MarchIDE's bare component too).
import type { Dependency } from "march/components/workspace/dependency-tree";

const tslib: Dependency = { name: "tslib", version: "2.6.2" };
const loopA: Dependency = { name: "event-bus", version: "1.2.0", dependencies: [] };
(loopA.dependencies as Dependency[]).push({ name: "event-store", version: "1.2.0", dependencies: [loopA] });

export const SHOP: Dependency = { name: "magaza-web", version: "2.4.0", dependencies: [
  { name: "router", version: "4.2.0", status: "outdated", note: "^4.0.0 · 5.0.0 çıktı", dependencies: [tslib, { name: "path-match", version: "6.2.1" }] },
  { name: "charts", version: "3.1.0", status: "vulnerable", note: "CVE-2026-1042", dependencies: [tslib, { name: "color-scale", version: "1.0.4" }, { name: "date-fns", version: "3.6.0" }] },
  { name: "payments-sdk", version: "8.0.1", dependencies: [{ name: "fetch-retry", version: "5.0.6" }, { name: "date-fns", version: "3.6.0" }] },
  loopA,
  { name: "image-tools", version: "0.9.0", status: "missing", note: "kurulmamış" },
  { name: "test-runner", version: "1.8.0", status: "dev", dependencies: [{ name: "assert-kit", version: "2.0.0" }] },
] };
