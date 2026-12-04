// The workbench's Parçalar tab loads only the topic tables of the sections its cards belong to (src/wb-topics.ts):
// every section in topics.ts › HUBS needs its loader there, and a lookup finds the same topic as the full table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("wb-topics: a loader for every section of topics.ts", () => {
  const hubs = [...readFileSync(new URL("../src/topics.ts", import.meta.url), "utf8").matchAll(/^  "(\/[\w-]+)": \w+,$/gm)].map((m) => m[1]);
  const load = [...readFileSync(new URL("../src/wb-topics.ts", import.meta.url), "utf8").matchAll(/^  "(\/[\w-]+)": \(\) => import\("\.\/topics\/[\w-]+\.ts"\),$/gm)].map((m) => m[1]);
  assert.ok(hubs.length > 20, "sections found");
  assert.deepEqual(load.sort(), hubs.sort());
});
