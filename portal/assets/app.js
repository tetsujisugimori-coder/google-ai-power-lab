"use strict";

const navigation = document.querySelector("#navigation");
const main = document.querySelector("#main");
const view = document.querySelector("#view");
const lab = globalThis.LAB;
const sectionMap = new Map(lab.sections.map(section => [section.id, section]));
const sourceMap = new Map(lab.sources.map(source => [source.id, source]));
const recordMap = new Map(lab.records.map(record => [record.id, record]));

function element(tag, content, attrs = {}) {
  const node = document.createElement(tag);
  if (content !== null) node.textContent = content;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

function anchor(content, href, attrs = {}) {
  return element("a", content, { href, ...attrs });
}

function tags(record) {
  const row = element("div", null, { class: "tags" });
  row.append(
    element("span", record.id, { class: "eyebrow" }),
    element("span", lab.kinds[record.kind], { class: "tag " + record.kind }),
    element("span", record.status, { class: "tag" })
  );
  return row;
}

function list(items) {
  const node = element("ul", null);
  for (const item of items) {
    const entry = element("li", null);
    entry.append(item);
    node.append(entry);
  }
  return node;
}

function home() {
  const hero = element("section", null, { class: "hero" });
  hero.append(
    element("h1", "Google AIを調べる、試す、引き継ぐ"),
    element("p", "Google AI Plusを起点に、公式の利用条件を調べ、WindowsとiPhoneで実際にできることを記録する研究資料室です。"),
    anchor("Windows・iPhoneの試験票を開く", "#devices"),
    element("span", " · "), anchor("第2次研究室を開く", "#lab")
  );
  const rooms = element("div", null, { class: "home-grid" });
  for (const [id, caption] of [
    ["antigravity", "Windowsの作業をiPhoneから操作する条件"],
    ["gemini", "対話、資料分析、Deep Research"],
    ["studio", "ブラウザでの試作とAPIの利用条件"],
    ["ledger", "公式仕様、測定結果、確認待ちを検索"]
  ]) {
    const card = anchor(sectionMap.get(id).title, "#" + id);
    card.append(element("span", caption));
    rooms.append(card);
  }
  view.append(hero, rooms, element("p", "公式資料の照合日 " + lab.checked));
}

function selectField(id, name, options) {
  const label = element("label", name, { for: id });
  const select = element("select", null, { id });
  for (const [value, title] of options) select.append(element("option", title, { value }));
  label.append(select);
  return [label, select];
}

function browse(section) {
  view.append(element("h1", section.title), element("p", section.intro));
  if (section.id === "sources") {
    view.append(list(lab.sources.map(source => anchor(source.title, source.url))));
    return;
  }
  const records = section.id === "ledger" ? lab.records
    : lab.records.filter(record => record.sections.includes(section.id));
  const filters = element("div", null, { class: "filters" });
  const search = element("input", null, { id: "search", type: "search", autocomplete: "off" });
  const searchLabel = element("label", "資料を検索", { for: "search" });
  searchLabel.append(search);
  const [statusLabel, status] = selectField("status", "研究状態",
    [["", "すべて"], ...lab.statuses.map(value => [value, value])]);
  const [kindLabel, kind] = selectField("kind", "根拠の分類", [["", "すべて"], ...Object.entries(lab.kinds)]);
  filters.append(searchLabel, statusLabel, kindLabel);
  const count = element("p", "", { class: "result-count", role: "status" });
  const results = element("ul", null, { class: "records" });
  function update() {
    const terms = search.value.normalize("NFKC").toLocaleLowerCase("ja").trim().split(/\s+/u).filter(Boolean);
    const visible = records.filter(record => {
      const haystack = [record.id, record.title, record.summary, ...record.notes,
        ...record.sections.map(id => sectionMap.get(id).title)]
        .join(" ").normalize("NFKC").toLocaleLowerCase("ja");
      return (!status.value || record.status === status.value)
        && (!kind.value || record.kind === kind.value)
        && terms.every(term => haystack.includes(term));
    });
    count.textContent = visible.length ? visible.length + " 件" : "該当する資料はありません。";
    results.replaceChildren();
    for (const record of visible) {
      const row = element("li", null);
      const heading = element("h2", null);
      heading.append(anchor(record.title, "#" + section.id + "/" + record.id));
      row.append(tags(record), heading, element("p", record.summary));
      results.append(row);
    }
  }
  search.addEventListener("input", update);
  status.addEventListener("change", update);
  kind.addEventListener("change", update);
  view.append(filters, count, results);
  update();
}

function ticket(record) {
  const key = "google-ai-power-lab:ticket:v1:" + record.id;
  const panel = element("section", null, { class: "ticket", "aria-labelledby": "ticket-title" });
  const heading = element("h2", "観測を記録", { id: "ticket-title" });
  const [statusLabel, status] = selectField("ticket-result", "試験結果",
    [["NOT_TESTED", "未実施"], ["PASS", "PASS"], ["PARTIAL", "PARTIAL"], ["FAIL", "FAIL"], ["HOLD", "HOLD"]]);
  const fields = [
    ["conditions", "実施日時・機種・OS・ブラウザ／アプリ版・回線", "例 2026-12-10 19:30 JST、iPhone、Safari、Wi-Fi"],
    ["observed", "行った操作・結果・未確認事項", "アカウント名、秘密鍵、私的なリンクは入力しないでください。"]
  ];
  const inputs = new Map();
  for (const [id, title, hint] of fields) {
    const label = element("label", title, { for: "ticket-" + id });
    const field = element("textarea", null, { id: "ticket-" + id, placeholder: hint, maxlength: "4000" });
    label.append(field);
    inputs.set(id, { label, field });
  }

  const feedback = element("output", "", { role: "status" });
  const download = element("button", "試験票をJSONで保存", { type: "button" });
  const collect = () => ({
    schema: 1, id: record.id, result: status.value,
    conditions: inputs.get("conditions").field.value, observed: inputs.get("observed").field.value
  });
  let unreadable = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved !== null) {
      if (saved?.schema !== 1 || saved.id !== record.id || !Array.from(status.options).some(option => option.value === saved.result)
          || fields.some(([id]) => typeof saved[id] !== "string" || saved[id].length > 4000)) {
        throw new Error("Invalid legacy draft");
      }
      if (Array.from(status.options).some(option => option.value === saved.result)) status.value = saved.result;
      for (const [id, { field }] of inputs) {
        if (typeof saved[id] === "string") field.value = saved[id].slice(0, 4000);
      }
    }
    feedback.textContent = saved ? "このブラウザの下書きを読み込みました。" : "入力はこのブラウザに自動保存されます。";
  } catch {
    unreadable = true;
    feedback.textContent = "下書きを読み込めませんでした。元データを保持しています。入力した試験票はJSONで保存できます。";
  }
  function save() {
    if (unreadable) return;
    try {
      localStorage.setItem(key, JSON.stringify(collect()));
      feedback.textContent = "このブラウザに下書きを保存しました。";
    } catch {
      feedback.textContent = "自動保存できません。移動する前に試験票をJSONで保存してください。";
    }
  }
  panel.addEventListener("input", save);
  panel.addEventListener("change", save);
  download.addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(collect(), null, 2) + "\n"], { type: "application/json" }));
    const link = anchor("", url, { download: record.id + ".json" });
    panel.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  panel.append(heading, statusLabel, ...Array.from(inputs.values(), item => item.label), download, feedback);
  return panel;
}

function detail(section, record) {
  const doc = element("article", null, { class: "detail" });
  doc.append(anchor(section.title + "へ戻る", "#" + section.id), tags(record),
    element("h1", record.title), element("p", record.summary), list(record.notes));
  if (record.sources.length) {
    doc.append(element("h2", "根拠資料"), list(record.sources.map(id => {
      const source = sourceMap.get(id);
      return anchor(source.title, source.url);
    })));
  }
  if (record.ticket) doc.append(ticket(record));
  view.append(doc);
}

function route({ focus = false } = {}) {
  const [sectionId, recordId] = location.hash.slice(1).split("/");
  const section = sectionMap.get(!sectionId || sectionId === "main" ? "home" : sectionId);
  const record = recordMap.get(recordId);
  if (sectionId === "main" && view.firstElementChild) {
    main.focus();
    return;
  }
  for (const link of navigation.querySelectorAll("a")) {
    if (link.hash === (sectionId === "lab" ? "#lab" : "#" + section?.id)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  view.replaceChildren();
  if (sectionId === "lab") renderPhase2(recordId);
  else if (!section || (recordId && (!record || (section.id !== "ledger" && !record.sections.includes(section.id))))) {
    view.append(element("h1", "資料が見つかりません"), anchor("研究台帳を開く", "#ledger"));
  } else if (record) detail(section, record);
  else if (section.id === "home") home();
  else browse(section);
  document.title = view.querySelector("h1").textContent + "｜Google AI 研究資料室";
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

for (const section of lab.sections) {
  if (section.group) navigation.append(element("h2", section.group));
  navigation.append(anchor(section.title, "#" + section.id));
}
navigation.prepend(anchor("第2次研究室", "#lab"));
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => route({ focus: true }));
route();
