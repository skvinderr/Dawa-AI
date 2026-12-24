import { it } from "node:test";
import assert from "node:assert/strict";
import { canTransition } from "../holds";

it("prevents skipped, repeated and reversed order transitions", () => {
  for (const [from, to] of [["HOLD_REQUESTED","CONFIRMED"],["CONFIRMED","READY"],["READY","COMPLETED"]]) {
    assert.ok(canTransition(from, to));
    assert.ok(canTransition(from, "CANCELLED"));
    assert.ok(!canTransition(from, from));
    assert.ok(!canTransition(to, from));
  }
  assert.ok(!canTransition("HOLD_REQUESTED", "COMPLETED"));
  assert.ok(!canTransition("COMPLETED", "CANCELLED"));
  assert.ok(!canTransition("CANCELLED", "COMPLETED"));
});
