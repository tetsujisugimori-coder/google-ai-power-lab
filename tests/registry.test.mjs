import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, resolve, dirname } from "node:path";
import test from "node:test";
import { monthlyFare } from "../benchmarks/fare.mjs";

await import("../portal/assets/registry.js");
const lab = globalThis.LAB;

function uniqueIds(records) {
  const ids = new Set(records.map(record => record.id));
  assert.equal(ids.size, records.length, "Each ID is unique");
  return ids;
}

test("registry IDs, data shape, destinations and official provenance", () => {
  const sections = uniqueIds(lab.sections);
  const sources = uniqueIds(lab.sources);
  uniqueIds(lab.records);
  assert.equal(sections.size, 17);
  for (const record of lab.records) {
    assert.match(record.id, /^[A-Z0-9]+-\d{2}$/u);
    assert.ok(record.title && record.summary && record.notes.length && record.sections.length);
    for (const id of record.sections) assert.ok(sections.has(id), id);
    for (const id of record.sources) assert.ok(sources.has(id), id);
    assert.ok(lab.statuses.includes(record.status), record.status);
    assert.ok(Object.hasOwn(lab.kinds, record.kind), record.kind);
    if (record.kind === "official") assert.ok(record.sources.length, record.id);
  }
  for (const source of lab.sources) {
    const url = new URL(source.url);
    assert.equal(url.protocol, "https:");
    assert.ok(!url.username && !url.password && source.title);
  }
});

test("repository documentation links and portal assets are present", async () => {
  async function files(directory) {
    const output = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (["node_modules", "test-results", "playwright-report"].includes(entry.name) || entry.name.startsWith(".")) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) output.push(...await files(path));
      else if (extname(path) === ".md") output.push(path);
    }
    return output;
  }
  for (const file of await files(".")) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/gu)) {
      if (/^(https?:|#)/u.test(match[1])) continue;
      const path = resolve(dirname(file), match[1].split("#")[0]);
      await stat(path).catch(() => assert.fail(file + " → " + match[1]));
    }
  }
  const index = await readFile("portal/index.html", "utf8");
  for (const match of index.matchAll(/(?:src|href)="(assets\/[^"]+)"/gu)) await stat("portal/" + match[1]);
});

test("positive synthetic fare result and fixture truth", async () => {
  const expected = JSON.parse(await readFile("benchmarks/fixtures/expected.json"));
  const csv = await readFile("benchmarks/fixtures/fares.csv", "utf8");
  assert.equal(monthlyFare(csv), expected.monthly_yen);
  assert.equal(expected.monthly_trips, 6);
  assert.equal(expected.stop_count, 3);
});

for (const [name, body] of [
  ["negative trips", "aoba,-1,500"], ["duplicate route", "aoba,6,500\naoba,1,500"],
  ["empty data", ""], ["missing unit", "aoba,6"], ["unsafe integer", "aoba,9007199254740992,500"]
]) {
  test("fare rejects " + name, () => assert.throws(() => monthlyFare("route,trips,unit_yen\n" + body)));
}
