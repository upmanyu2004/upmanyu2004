import test from "node:test";
import assert from "node:assert/strict";
import { catalogue, byCode, searchCatalogue, advance } from "./catalogue.js";
test("each item appears once in both book layouts and in the store", () => {
  for (const size of [4, 8, 12]) {
    const seen = [];
    for (let page = 0; page < catalogue.length / size; page++)
      seen.push(...searchCatalogue({ page }, size).items);
    assert.deepEqual(seen, catalogue);
    assert.equal(byCode.size, seen.length);
  }
});
test("lookup and filters use the same item references", () => {
  assert.equal(
    searchCatalogue({ q: "demo-002" }, 8).items[0],
    byCode.get("DEMO-002"),
  );
  assert.equal(
    searchCatalogue({ q: "Microscope", cat: 1, brand: 1 }, 12).count,
    2,
  );
  assert.equal(
    searchCatalogue({ q: "microscope", scope: "industry" }, 12).count,
    0,
  );
  assert.equal(searchCatalogue({ cat: 5 }, 12).count, 4);
});
test("a request needs a quote and buyer approval before fulfillment", () => {
  const start = { stage: "Submitted" };
  assert.throws(() => advance(start, "Approved"));
  assert.throws(() => advance(start, "Quoted", 0));
  const quote = advance(start, "Quoted", 123);
  assert.throws(() => advance(quote, "Dispatched"));
  const fulfilled = [
    "Approved",
    "Processing",
    "Dispatched",
    "Delivered",
  ].reduce((o, s) => advance(o, s), quote);
  assert.equal(fulfilled.total, 123);
  assert.equal(fulfilled.stage, "Delivered");
  assert.throws(() => advance(fulfilled, "Withdrawn"));
  assert.throws(() => advance(advance(quote, "Withdrawn"), "Approved"));
});
