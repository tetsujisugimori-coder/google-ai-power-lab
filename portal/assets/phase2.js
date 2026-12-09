"use strict";

const unsavedTrialDrafts = new Map();

function renderPhase2(roomId) {
  const phase = globalThis.Phase2;
  const store = globalThis.TrialStore;
  const room = phase.rooms.find(item => item.id === roomId);
  if (!room) {
    view.append(element("h1", "第2次研究室"), element("p", "目的に合わせて研究室を開き、実験の条件と結果を記録できます。"));
    const grid = element("div", null, { class: "home-grid" });
    for (const item of phase.rooms) {
      const card = anchor(item.title, "#lab/" + item.id);
      card.append(element("span", item.goal));
      grid.append(card);
    }
    view.append(grid);
    return;
  }

  const header = element("section", null, { class: "hero" });
  header.append(anchor("第2次研究室一覧", "#lab"), element("h1", room.title), element("p", room.goal),
    element("small", "資料更新 " + phase.updated));
  view.append(header);
  const [basis, finding] = phase.findings[room.id];
  const summary = element("p", null);
  summary.append(element("strong", basis + "　"), document.createTextNode(finding));
  view.append(summary);
  if (room.id === "build") {
    const link = element("p", null);
    link.append(anchor("Markdownメモ管理アプリを開く（Work Cloud対照）", "memo/index.html"));
    view.append(link);
  }
  const references = element("details", null, { class: "phase-references" });
  references.append(element("summary", "研究資料・公式仕様・関連課題"));
  const items = lab.records.filter(item => item.sections.some(id => room.sections.includes(id)));
  references.append(list(items.map(item => {
    const label = element("span", null);
    label.append(tags(item), anchor(item.title, "#ledger/" + item.id));
    return label;
  })));
  const links = [...room.issues.map(id => anchor("Issue #" + id, phase.issueRoot + id)),
    anchor("第1次固定版 PR #8", phase.recordRoot)];
  references.append(list(links));
  view.append(references);

  const form = element("form", null, { class: "ticket", "aria-labelledby": "phase-form-title" });
  form.append(element("h2", "試験票", { id: "phase-form-title" }),
    element("p", "端末・モデル・条件と観測を記録します。証拠欄には公開できる参照IDを入力してください。"));
  const [caseLabel, caseId] = selectField("phase-case", "試験ID", room.cases.map(id => [id, id]));
  const [kindLabel, kind] = selectField("phase-kind", "根拠の分類", Object.entries(phase.kinds).filter(([id]) => id !== "legacy"));
  kind.value = "pending";
  const [resultLabel, result] = selectField("phase-result", "評価結果", Object.entries(phase.statuses));
  const controls = { caseId, kind, result };
  form.append(caseLabel, kindLabel, resultLabel);
  const labels = { environment: "実行環境・操作者", model: "使用モデル・版", conditions: "試験条件", observed: "観測結果", unknown: "未確認事項", evidence: "証拠の参照ID" };
  for (const [key, label] of Object.entries(labels)) {
    const control = element(key === "observed" || key === "conditions" ? "textarea" : "input", null,
      { id: "phase-" + key, maxlength: store.fields[key] });
    const caption = element("label", label, { for: control.id });
    caption.append(control);
    form.append(caption);
    controls[key] = control;
  }
  const buttons = element("div", null, { class: "phase-actions" });
  const save = element("button", "試験を履歴に追加", { type: "submit" });
  const draft = element("button", "編集中の試験票をJSONで保存", { type: "button" });
  const feedback = element("output", "", { role: "status" });
  const oldDraft = element("button", "読めない下書きを取得", { type: "button" });
  const clearDraft = element("button", "元の下書きを退避して保存を再開", { type: "button" });
  oldDraft.hidden = true;
  clearDraft.hidden = true;
  const importDraft = element("input", null, { id: "phase-import-draft", type: "file", accept: ".json,application/json" });
  const draftLabel = element("label", "試験票の下書きJSONを開く", { for: importDraft.id });
  draftLabel.append(importDraft);
  buttons.append(save, draft, oldDraft, clearDraft);
  form.append(buttons, draftLabel, feedback);
  view.append(form);

  const panel = element("section", null, { class: "ticket", "aria-labelledby": "phase-history-title" });
  const panelFeedback = element("output", "", { role: "status" });
  const backup = element("button", "全履歴をJSONで保存", { type: "button" });
  const importInput = element("input", null, { id: "phase-import", type: "file", accept: ".json,application/json" });
  const importLabel = element("label", "履歴または第1次試験票JSONを読み込む", { for: importInput.id });
  importLabel.append(importInput);
  const readLegacy = element("button", "同じブラウザの第1次下書きを追加", { type: "button" });
  const recover = element("button", "読めない保存データをJSONで取得", { type: "button" });
  recover.hidden = true;
  const restart = element("button", "元データを退避して空の履歴を開始", { type: "button" });
  restart.hidden = true;
  const [filterLabel, filter] = selectField("phase-filter", "履歴の根拠", [["", "すべて"], ...Object.entries(phase.kinds)]);
  const [stateLabel, state] = selectField("phase-state", "履歴の評価", [["", "すべて"], ...Object.entries(phase.statuses)]);
  const [olderLabel, older] = selectField("phase-older", "比較元の試験", []);
  const [newerLabel, newer] = selectField("phase-newer", "比較先の試験", []);
  const compare = element("div", null, { class: "phase-compare" });
  const history = element("ul", null, { class: "records" });
  panel.append(element("h2", "試験履歴", { id: "phase-history-title" }), backup, importLabel, readLegacy, recover, restart, panelFeedback,
    filterLabel, stateLabel, history, element("h3", "2件を比較"), olderLabel, newerLabel, compare);
  view.append(panel);

  const draftKey = store.KEY + ":draft:" + room.id;
  let editId = "";
  let editTime = "";
  let rows = [];
  let badRaw = null;
  let unreadableDraft = null;
  function load() {
    const raw = localStorage.getItem(store.KEY);
    try {
      const parsed = raw === null ? [] : store.parse(raw);
      badRaw = null;
      recover.hidden = true;
      restart.hidden = true;
      return parsed;
    } catch {
      badRaw = raw;
      recover.hidden = false;
      restart.hidden = false;
      throw new Error("ブラウザの履歴を読み込めません。元データを退避できます。");
    }
  }
  function persist(items) {
    try {
      const { added, records } = store.merge(load(), items);
      const data = store.serialize(records);
      if (new TextEncoder().encode(data).length > store.MAX_BYTES) throw new Error("履歴全体が1 MiBを超えます。");
      if (added) localStorage.setItem(store.KEY, data);
      rows = records;
      refresh();
      return added;
    } catch (error) {
      if (error instanceof DOMException) throw new Error("ブラウザに保存できません。編集中の試験票をJSONで保存してください。");
      throw error;
    }
  }
  function draftValues() {
    return Object.fromEntries(Object.entries(controls).map(([key, field]) => [key, field.value]));
  }
  function snapshot() {
    editId ||= "trial-" + Array.from(crypto.getRandomValues(new Uint8Array(12)), value => value.toString(16).padStart(2, "0")).join("");
    editTime ||= new Date().toISOString();
    return store.record({ ...draftValues(), id: editId, at: editTime, room: room.id });
  }
  function fillDraft(values) {
    for (const [key, value] of Object.entries(store.draft(values, room))) controls[key].value = value;
  }
  try {
    const raw = localStorage.getItem(draftKey);
    if (raw !== null) {
      unreadableDraft = raw;
      const previous = JSON.parse(raw);
      if (!previous) throw new Error("Invalid draft");
      fillDraft(previous.values ?? previous);
      if (typeof previous.editId === "string" && typeof previous.editTime === "string") {
        editId = previous.editId;
        editTime = previous.editTime;
      }
      unreadableDraft = null;
      feedback.textContent = "下書きを復元しました。";
    }
  } catch {
    oldDraft.hidden = unreadableDraft === null;
    clearDraft.hidden = unreadableDraft === null;
    feedback.textContent = "下書きを復元できませんでした。元データを保持しています。";
  }
  const retained = unsavedTrialDrafts.get(room.id);
  if (retained) {
    fillDraft(retained);
    feedback.textContent = "この画面に保持していた下書きを表示しました。JSONで保存できます。";
  }
  function preserveDraft() {
    if (unreadableDraft !== null) throw new Error("元の下書きが読めないため保護しています。");
    localStorage.setItem(draftKey, JSON.stringify({ values: draftValues(), editId, editTime }));
    unsavedTrialDrafts.delete(room.id);
  }
  form.addEventListener("input", () => {
    editId = "";
    editTime = "";
    try {
      preserveDraft();
      feedback.textContent = "下書きを保存しました。";
    } catch {
      unsavedTrialDrafts.set(room.id, draftValues());
      feedback.textContent = "下書きを保存できません。ブラウザを閉じる前にJSONで保存してください。";
    }
  });
  function download(text, filename) {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const link = anchor("", url, { download: filename });
    panel.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  draft.addEventListener("click", () => {
    try {
      download(JSON.stringify({ schema: 2, draft: { room: room.id, values: draftValues() } }, null, 2) + "\n", "trial-draft.json");
    } catch (error) { feedback.textContent = error.message; }
  });
  oldDraft.addEventListener("click", () => {
    if (unreadableDraft !== null) download(unreadableDraft, "trial-draft-recovery.json");
  });
  clearDraft.addEventListener("click", () => {
    try {
      if (unreadableDraft === null || localStorage.getItem(draftKey) !== unreadableDraft) {
        throw new Error("元の下書きが別の画面で変更されました。");
      }
      localStorage.setItem(draftKey + ":recovery:" + new Date().toISOString(), unreadableDraft);
      localStorage.setItem(draftKey, JSON.stringify({ values: draftValues(), editId, editTime }));
      unreadableDraft = null;
      unsavedTrialDrafts.delete(room.id);
      oldDraft.hidden = true;
      clearDraft.hidden = true;
      feedback.textContent = "元の下書きを退避し、今の入力を保存しました。";
    } catch (error) { feedback.textContent = error.message; }
  });
  importDraft.addEventListener("change", async () => {
    const file = importDraft.files[0];
    if (!file) return;
    try {
      if (file.size > store.MAX_BYTES) throw new Error("1 MiB以下のJSONを選んでください。");
      const content = JSON.parse(await file.text());
      if (content?.schema !== 2 || content.draft?.room !== room.id) {
        throw new Error("この研究室で書き出した下書きJSONを選んでください。");
      }
      fillDraft(content.draft.values);
      editId = "";
      editTime = "";
      try {
        preserveDraft();
        feedback.textContent = "下書きを読み込みました。";
      } catch {
        unsavedTrialDrafts.set(room.id, draftValues());
        feedback.textContent = "下書きを画面に読み込みました。JSONを保管してください。";
      }
    } catch (error) { feedback.textContent = error.message; }
    finally { importDraft.value = ""; }
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    try {
      const added = persist([snapshot()]);
      feedback.textContent = added ? "履歴に追加しました。" : "この試験票は登録済みです。";
      try { preserveDraft(); } catch { /* Committed history remains available. */ }
    } catch (error) { feedback.textContent = error.message; }
  });
  backup.addEventListener("click", () => {
    try { download(store.serialize(load()), "trial-history.json"); }
    catch (error) { panelFeedback.textContent = error.message; }
  });
  recover.addEventListener("click", () => {
    if (badRaw !== null) download(badRaw, "trial-history-recovery.json");
  });
  restart.addEventListener("click", () => {
    try {
      if (badRaw === null || localStorage.getItem(store.KEY) !== badRaw) {
        throw new Error("別の画面で状態が変わりました。再読込みしてから確認してください。");
      }
      const key = store.KEY + ":recovery:" + new Date().toISOString();
      localStorage.setItem(key, badRaw);
      localStorage.removeItem(store.KEY);
      rows = load();
      refresh();
      panelFeedback.textContent = "元データをブラウザに退避し、空の履歴を開始しました。";
    } catch (error) {
      panelFeedback.textContent = error instanceof DOMException ? "退避できません。元データをJSONで取得してください。" : error.message;
    }
  });
  importInput.addEventListener("change", async () => {
    const file = importInput.files[0];
    if (!file) return;
    try {
      if (file.size > store.MAX_BYTES) throw new Error("1 MiB以下のJSONを選んでください。");
      const added = persist(store.parse(await file.text()));
      panelFeedback.textContent = added + "件の履歴を読み込みました。";
    } catch (error) {
      panelFeedback.textContent = "取り込めませんでした。 " + error.message;
    } finally {
      importInput.value = "";
    }
  });
  readLegacy.addEventListener("click", () => {
    try {
      const migrated = [];
      let invalid = 0;
      for (const item of lab.records.filter(item => item.ticket)) {
        const raw = localStorage.getItem("google-ai-power-lab:ticket:v1:" + item.id);
        if (raw === null) continue;
        try { migrated.push(store.legacy(JSON.parse(raw))); } catch { invalid++; }
      }
      panelFeedback.textContent = persist(migrated) + "件を追加しました。読み込みできない下書き " + invalid + "件。";
    } catch (error) { panelFeedback.textContent = error.message; }
  });

  function renderComparison() {
    const first = rows.find(item => item.id === older.value);
    const second = rows.find(item => item.id === newer.value);
    compare.replaceChildren();
    if (!first || !second || first.id === second.id) return;
    for (const row of [first, second]) {
      const column = element("section", null);
      column.append(element("h4", row.caseId + " · " + phase.statuses[row.result]),
        element("p", phase.kinds[row.kind] + " · " + (row.at || "日時なし")));
      const data = element("dl", null);
      for (const key of Object.keys(labels)) data.append(element("dt", labels[key]), element("dd", row[key] || "未記録"));
      column.append(data);
      compare.append(column);
    }
  }
  function refresh() {
    const visible = rows.filter(item => (room.id === "evidence" || item.room === room.id)
      && (!filter.value || item.kind === filter.value) && (!state.value || item.result === state.value))
      .sort((a, b) => b.at.localeCompare(a.at));
    history.replaceChildren();
    if (!visible.length) history.append(element("li", "該当する試験票はありません。"));
    for (const item of visible) {
      const entry = element("li", null);
      const kindTag = element("span", phase.kinds[item.kind], { class: "tag " + item.kind });
      entry.append(element("h3", item.caseId + " · " + phase.statuses[item.result]), kindTag,
        element("p", [item.at, item.environment, item.model].filter(Boolean).join(" · ")),
        element("p", item.observed || "観測の記録なし"));
      history.append(entry);
    }
    for (const select of [older, newer]) {
      const previous = select.value;
      select.replaceChildren(element("option", "選択してください", { value: "" }));
      for (const item of visible) select.append(element("option", item.caseId + " · " + phase.statuses[item.result] + " · " + (item.at || "日時なし"), { value: item.id }));
      if (visible.some(item => item.id === previous)) select.value = previous;
    }
    renderComparison();
  }
  for (const select of [filter, state]) select.addEventListener("change", refresh);
  for (const select of [older, newer]) select.addEventListener("change", renderComparison);
  try { rows = load(); } catch (error) { panelFeedback.textContent = error.message; }
  refresh();
}
