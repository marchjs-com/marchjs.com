// The playground's top-level elements (src/playground/roots.ts): an apostrophe in JSX text is text, not the start of a
// string, so it never pairs with a later apostrophe (one inside a `{/* … */}` comment) and hides the next roots.
import { test } from "node:test";
import assert from "node:assert/strict";
const { findRoots, jsxTree } = await import("../src/playground/roots.ts");

test("findRoots: an apostrophe in JSX text inside a function does not hide the roots after it", () => {
  const src = [
    "const Row = () => <p>Can'dan aç</p>",
    "const Other = () => (",
    "  <div>",
    "    {/* it's a comment */}",
    "    <b>x</b>",
    "  </div>",
    ")",
    "<Button label=\"one\" />",
    "<Badge>two</Badge>",
  ].join("\n");
  assert.deepEqual(findRoots(src).map((r) => r.name), ["Button_1", "Badge_1"]);
});

test("findRoots: an apostrophe in a root's own text and a value element in a call", () => {
  const src = "items.map((x) => <li>it's {x}</li>)\n<Card>Don't</Card>\n<Button label=\"b\" />";
  assert.deepEqual(findRoots(src).map((r) => r.name), ["Card_1", "Button_1"]);
});

test("jsxTree: an apostrophe in text between elements", () => {
  const src = "const A = () => <div>Can'dan <b>x</b> {/* it's */} <i>y</i></div>";
  const [div] = jsxTree(src);
  assert.deepEqual(div.kids.map((k) => k.tag), ["b", "i"]);
});
