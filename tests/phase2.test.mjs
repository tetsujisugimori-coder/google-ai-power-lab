import assert from "node:assert/strict";
import test from "node:test";
import "../portal/assets/registry.js";
import "../portal/assets/phase2-data.js";
import "../portal/assets/trial-store.js";

const { legacy, merge, parse, record, serialize } = globalThis.TrialStore;
const sample = {
  id: "trial-001", caseId: "IP-02a", room: "remote", result: "PASS", kind: "synthetic",
  at: "2026-12-10T00:00:00.000Z", environment: "Cloud", model: "", conditions: "fixture",
  observed: "same session", unknown: "", evidence: ""
};

test("all eight research rooms have valid first-phase sources and cases", () => {
  const { rooms } = globalThis.Phase2;
  const { sections } = globalThis.LAB;
  assert.equal(rooms.length, 8);
  assert.equal(new Set(rooms.map(room => room.id)).size, 8);
  for (const room of rooms) {
    assert.ok(room.cases.length > 0 && room.issues.length > 0 && room.goal);
    assert.ok(room.sections.every(id => sections.some(section => section.id === id)), room.id);
  }
});

test("results require observables and explicit empirical or synthetic classification", () => {
  for (const variant of [{ kind: "official" }, { result: ["PASS"], kind: "pending", observed: "", conditions: "" }, { room: "build" }, { observed: " " }, { conditions: "" }, { at: "" },
    { at: "2026-02-30T00:00:00.000Z" }, { model: 0 }, { evidence: "a".repeat(301) }]) {
    assert.throws(() => record({ ...sample, ...variant }));
  }
  assert.deepEqual(parse(serialize([sample])), [sample]);
});

test("legacy import preserves observation and does not invent provenance", () => {
  const input = { schema: 1, id: "IP-02", result: "PARTIAL", conditions: "Wi-Fi", observed: "待機" };
  assert.deepEqual(parse(JSON.stringify(input)), [legacy(input)]);
  assert.equal(legacy(input).kind, "legacy");
  assert.equal(legacy(input).at, "");
  assert.throws(() => legacy({ ...input, id: "AG-02" }));
});

test("history import deduplicates, rejects conflicts atomically and refuses corrupt input", () => {
  const existing = [sample];
  assert.equal(merge(existing, [sample, { ...sample, id: "other" }]).added, 0);
  assert.throws(() => merge(existing, [{ ...sample, observed: "different" }]), /同じID/);
  assert.throws(() => merge(existing, [{ ...sample, id: "other" }, { ...sample, id: "other", observed: "different" }]), /同じID/);
  assert.deepEqual(existing, [sample]);
  assert.throws(() => parse("{"));
  assert.throws(() => parse(JSON.stringify({ schema: 2, records: Array(201).fill(sample) })));
  assert.throws(() => parse("あ".repeat(400000)), /1 MiB/);
});
