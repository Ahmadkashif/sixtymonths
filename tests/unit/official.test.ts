/** The worked examples in the states' own manuals. */
import { expect, test } from "vitest";
import { examples } from "../../src/site/examples.ts";
test.each(examples)("$state $at: $about", (x) => { expect(x.ours()).toBe(x.answer); });
test("the simple way gets some of them right and some wrong", () => { const right = examples.filter((x) => x.simple() === x.answer).length; expect(right).toBeGreaterThan(5); expect(right).toBeLessThan(examples.length); });
