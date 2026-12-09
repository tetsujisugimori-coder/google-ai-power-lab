"use strict";

globalThis.TrialStore = (() => {
  const KEY = "google-ai-power-lab:trials:v2";
  const LIMIT = 200;
  const MAX_BYTES = 1024 * 1024;
  const fields = { environment: 160, model: 160, conditions: 4000, observed: 4000, unknown: 1000, evidence: 300 };
  const validText = (value, max) => typeof value === "string" && value.length <= max;
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

  function record(input) {
    const { rooms, statuses, kinds } = globalThis.Phase2;
    const room = rooms.find(item => item.id === input?.room);
    if (!object(input) || !validText(input.id, 100) || !/^[\w-]+$/u.test(input.id)
        || !validText(input.caseId, 60) || !/^[\w-]+$/u.test(input.caseId)
        || typeof input.result !== "string" || !Object.hasOwn(statuses, input.result)
        || typeof input.kind !== "string" || !Object.hasOwn(kinds, input.kind)
        || !room
        || (input.kind === "legacy"
          ? !globalThis.LAB.records.some(item => item.ticket && item.id === input.caseId)
            || room.id !== legacyRoom(input.caseId)
          : !room.cases.includes(input.caseId))
        || !validText(input.at, 35)
        || (input.at ? !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/u.test(input.at)
          || Number.isNaN(Date.parse(input.at)) || new Date(input.at).toISOString() !== input.at
          : input.kind !== "legacy")) {
      throw new Error("試験票の形式、分類、状態または日時が正しくありません。");
    }
    const output = { id: input.id, caseId: input.caseId, room: input.room, result: input.result, kind: input.kind, at: input.at };
    for (const [name, max] of Object.entries(fields)) {
      if (!Object.hasOwn(input, name) || !validText(input[name], max)) throw new Error("入力欄の形式や長さを確認してください。");
      output[name] = input[name].trim();
    }
    if (["PASS", "FAIL", "PARTIAL"].includes(output.result) && output.kind !== "legacy") {
      if (!["measured", "synthetic"].includes(output.kind) || !output.observed || !output.conditions) {
        throw new Error("PASS・PARTIAL・FAILには実測または合成対照の条件と観測を記録してください。");
      }
    }
    return output;
  }

  const legacyRoom = id => /^(WIN|IP)-/u.test(id) ? "remote" : "evidence";

  function legacy(value) {
    if (!object(value) || value.schema !== 1 || !globalThis.LAB.records.some(item => item.ticket && item.id === value.id)) {
      throw new Error("この旧版試験票のIDを確認できません。");
    }
    const room = legacyRoom(value.id);
    return record({
      id: "legacy-" + value.id, caseId: value.id, room, result: value.result, kind: "legacy", at: "",
      environment: "", model: "", conditions: value.conditions, observed: value.observed, unknown: "", evidence: ""
    });
  }

  function parse(raw) {
    if (new TextEncoder().encode(raw).length > MAX_BYTES) throw new Error("1 MiB以下のJSONを選んでください。");
    const input = JSON.parse(raw);
    if (input?.schema === 1) return [legacy(input)];
    if (!object(input) || input.schema !== 2 || !Array.isArray(input.records) || input.records.length > LIMIT) {
      throw new Error("バージョン2の試験履歴JSONを選んでください。");
    }
    return merge([], input.records.map(record)).records;
  }

  function merge(current, incoming) {
    const byId = new Map(current.map(item => [item.id, item]));
    const fingerprints = new Set(current.map(fingerprint));
    const records = [...current];
    let added = 0;
    for (const entry of incoming) {
      const existing = byId.get(entry.id);
      const signature = fingerprint(entry);
      if (existing && fingerprint(existing) !== signature) throw new Error("同じIDで内容が異なる履歴があります。元の履歴を保持しました。");
      byId.set(entry.id, entry);
      if (fingerprints.has(signature)) continue;
      records.push(entry);
      fingerprints.add(signature);
      added++;
    }
    if (records.length > LIMIT) throw new Error("履歴は200件までです。");
    return { added, records };
  }

  function fingerprint({ id, ...data }) {
    return JSON.stringify(data);
  }

  function draft(value, room) {
    const fieldsOnly = ["caseId", "kind", "result", ...Object.keys(fields)];
    if (!object(value) || !fieldsOnly.every(key => Object.hasOwn(value, key) && validText(value[key], fields[key] ?? 60))
        || !room.cases.includes(value.caseId)
        || !Object.hasOwn(globalThis.Phase2.kinds, value.kind) || value.kind === "legacy"
        || !Object.hasOwn(globalThis.Phase2.statuses, value.result)) {
      throw new Error("試験票の下書き形式または対象の研究室が一致しません。");
    }
    return Object.fromEntries(fieldsOnly.map(key => [key, value[key]]));
  }

  const serialize = records => JSON.stringify({ schema: 2, records }, null, 2) + "\n";
  return { KEY, MAX_BYTES, fields, record, legacy, parse, merge, serialize, draft };
})();
