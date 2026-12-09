"use strict";

const storageKey = "google-ai-power-lab:markdown-memos:v1";
const maxBytes = 1024 * 1024;
const maxNotes = 200;
const maxTags = 12;
const normalize = text => text.normalize("NFKC").toLocaleLowerCase("ja").trim();
const $ = id => document.getElementById(id);
const title = $("title");
const tags = $("tags");
const body = $("body");
const preview = $("preview");
const search = $("search");
const filter = $("tag-filter");
const list = $("notes");
const feedback = $("feedback");

let notes = [];
let selected = null;
let baseline = null;
let storageAvailable = true;
let brokenStorage = false;
let memoryOnlyChanges = false;

function node(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}

function notify(message) {
  feedback.textContent = message;
}

function inline(container, text) {
  const pattern = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|(!?)\[([^[\]\n]+)\]\(([^)\s]+)\)/gu;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    container.append(text.slice(cursor, match.index));
    cursor = match.index + match[0].length;
    if (match[1]) container.append(node("code", match[1]));
    else if (match[2]) container.append(node("strong", match[2]));
    else if (match[3]) container.append(node("em", match[3]));
    else if (!match[4] && /^https?:\/\//iu.test(match[6])) {
      let target;
      try { target = new URL(match[6]); } catch { /* show malformed links as text */ }
      if (target && ["http:", "https:"].includes(target.protocol) && !target.username && !target.password) {
        const link = node("a", match[5]);
        link.href = target.href;
        link.rel = "noreferrer";
        container.append(link);
      } else container.append(match[0]);
    } else container.append(match[0]);
  }
  container.append(text.slice(cursor));
}

function renderPreview() {
  const result = document.createDocumentFragment();
  const lines = body.value.split(/\r?\n/u);
  let code = null;
  let items = null;

  for (const line of lines) {
    if (/^`{3}(?:[\w+-]+)?\s*$/u.test(line) && code === null) {
      code = [];
      items = null;
      continue;
    }
    if (code !== null) {
      if (/^`{3}\s*$/u.test(line)) {
        const pre = node("pre");
        pre.append(node("code", code.join("\n")));
        result.append(pre);
        code = null;
      } else code.push(line);
      continue;
    }
    const bullet = /^(?:([-*+])|(\d+)[.)])\s+(.+)$/u.exec(line);
    if (bullet) {
      const tag = bullet[1] ? "ul" : "ol";
      if (items?.localName !== tag) {
        items = node(tag);
        if (bullet[2] && Number(bullet[2]) <= 2147483647) items.start = Number(bullet[2]);
        result.append(items);
      }
      const entry = node("li");
      inline(entry, bullet[3]);
      items.append(entry);
      continue;
    }
    items = null;
    if (!line.trim()) continue;
    const heading = /^(#{1,6})\s+(.+)$/u.exec(line);
    const quote = /^>\s?(.*)$/u.exec(line);
    const block = node(heading ? "h" + Math.min(heading[1].length + 2, 6) : quote ? "blockquote" : "p");
    inline(block, heading?.[2] ?? quote?.[1] ?? line);
    result.append(block);
  }

  if (code !== null) {
    const pre = node("pre");
    pre.append(node("code", code.join("\n")));
    result.append(pre);
  }
  preview.replaceChildren(result);
}

function checkTags(values) {
  return Array.isArray(values) && values.length <= maxTags
    && values.every(value => typeof value === "string" && value === value.trim()
      && value.length > 0 && value.length <= 28 && !/[,，、\r\n]/u.test(value))
    && new Set(values.map(normalize)).size === values.length;
}

function serialize(collection, indent = undefined) {
  return JSON.stringify({ schema: 1, notes: collection }, null, indent);
}

function validDate(value) {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString() === value;
}

function parse(text) {
  if (new TextEncoder().encode(text).length > maxBytes) throw new Error("JSONは1 MiB以下にしてください。");
  const data = JSON.parse(text);
  if (data?.schema !== 1 || !Array.isArray(data.notes) || data.notes.length > maxNotes) {
    throw new Error("形式または件数が対応範囲外です。");
  }
  const identities = new Set();
  return data.notes.map(note => {
    if (!note || typeof note.id !== "string" || !/^[a-f0-9]{32}$/u.test(note.id)
      || typeof note.title !== "string" || !note.title.trim() || note.title.length > 120
      || typeof note.body !== "string" || note.body.length > 40000
      || !checkTags(note.tags) || !validDate(note.updatedAt)) {
      throw new Error("メモの項目の形式が不正です。");
    }
    if (identities.has(note.id)) throw new Error("同じIDのメモがJSONに複数あります。");
    identities.add(note.id);
    return { id: note.id, title: note.title, body: note.body, tags: note.tags, updatedAt: note.updatedAt };
  });
}

function describeStorage() {
  $("recovery").hidden = !brokenStorage;
  $("storage-status").textContent = brokenStorage
    ? "このブラウザーの保存データを読み込めません。退避してから初期化できます。"
    : storageAvailable
      ? "メモはこのブラウザーに保存します。端末間で移すときはJSONを書き出してください。"
      : "このブラウザーの保存領域を利用できません。閉じる前にJSONを書き出してください。";
}

function initializeStorage() {
  try {
    baseline = localStorage.getItem(storageKey);
  } catch {
    storageAvailable = false;
    describeStorage();
    return;
  }
  if (baseline !== null) {
    try { notes = parse(baseline); }
    catch { brokenStorage = true; }
  }
  describeStorage();
}

function updateCollection(candidate) {
  const encoded = serialize(candidate);
  if (candidate.length > maxNotes || new TextEncoder().encode(serialize(candidate, 2) + "\n").length > maxBytes) {
    throw new Error("保存できる上限に達しました。200件、書き出しサイズ1 MiBまでです。");
  }
  if (brokenStorage) throw new Error("保存前に破損データを退避して初期化してください。");
  if (storageAvailable) {
    let latest;
    try { latest = localStorage.getItem(storageKey); }
    catch {
      storageAvailable = false;
      describeStorage();
    }
    if (storageAvailable && latest !== baseline) {
      throw new Error("別の画面でデータが更新されました。編集中の内容を控え、再読込してください。");
    }
    if (storageAvailable) {
      try {
        localStorage.setItem(storageKey, encoded);
        baseline = encoded;
      } catch {
        storageAvailable = false;
        describeStorage();
      }
    }
  }
  notes = candidate;
  memoryOnlyChanges = !storageAvailable;
}

function renderList() {
  const lastFilter = normalize(filter.value);
  const tagNames = new Map();
  for (const note of notes) {
    for (const tag of note.tags) tagNames.set(normalize(tag), tag);
  }
  const all = node("option", "すべて");
  all.value = "";
  filter.replaceChildren(all);
  for (const [id, name] of [...tagNames].sort((a, b) => a[1].localeCompare(b[1], "ja"))) {
    const option = node("option", name);
    option.value = id;
    filter.append(option);
  }
  filter.value = tagNames.has(lastFilter) ? lastFilter : "";

  const terms = normalize(search.value).split(/\s+/u).filter(Boolean);
  const visible = notes.filter(note => {
    const haystack = normalize([note.title, note.body, ...note.tags].join("\n"));
    return (!filter.value || note.tags.some(tag => normalize(tag) === filter.value))
      && terms.every(term => haystack.includes(term));
  });
  visible.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  $("count").textContent = visible.length ? visible.length + " 件" : "該当するメモはありません。";
  list.replaceChildren();
  for (const note of visible) {
    const entry = node("li");
    const button = node("button", note.title);
    button.type = "button";
    button.className = "note-link";
    if (selected?.id === note.id) button.setAttribute("aria-current", "true");
    if (note.tags.length) button.append(node("small", note.tags.join("、")));
    button.addEventListener("click", () => {
      if (selected?.id !== note.id && mayLeave()) showEditor(note, true);
    });
    entry.append(button);
    list.append(entry);
  }
}

function isDirty() {
  return title.value !== (selected?.title ?? "")
    || tags.value !== (selected?.tags.join(", ") ?? "")
    || body.value !== (selected?.body ?? "");
}

function mayLeave() {
  return !isDirty() || window.confirm("編集中の内容を破棄しますか？");
}

function showEditor(note, focus = false) {
  selected = note;
  $("editor-heading").textContent = note ? "メモの編集" : "新規メモ";
  title.value = note?.title ?? "";
  tags.value = note?.tags.join(", ") ?? "";
  body.value = note?.body ?? "";
  $("delete").hidden = !note;
  renderPreview();
  renderList();
  if (focus) title.focus();
}

function makeId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, "0")).join("");
}

function download(name, contents, type) {
  const link = node("a");
  const url = URL.createObjectURL(new Blob([contents], { type }));
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("new-note").addEventListener("click", () => {
  if (mayLeave()) showEditor(null, true);
});
search.addEventListener("input", renderList);
filter.addEventListener("change", renderList);
body.addEventListener("input", renderPreview);

document.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  const noteTitle = title.value.trim();
  if (!noteTitle) {
    notify("タイトルを入力してください。");
    title.focus();
    return;
  }
  const noteTags = tags.value.split(/[,，、]/u).map(tag => tag.trim()).filter(Boolean);
  if (!checkTags(noteTags)) {
    notify("タグは重複なしで12個まで、1個28文字以内です。");
    tags.focus();
    return;
  }
  const note = {
    id: selected?.id ?? makeId(), title: noteTitle, body: body.value,
    tags: noteTags, updatedAt: new Date().toISOString()
  };
  try {
    updateCollection(selected ? notes.map(saved => saved.id === note.id ? note : saved) : [...notes, note]);
    showEditor(note);
    notify(storageAvailable ? "メモを保存しました。" : "メモを画面に保持しました。JSONを書き出してください。");
  } catch (error) { notify(error.message); }
});

$("delete").addEventListener("click", () => {
  if (!selected || !window.confirm("編集中の内容を含め、このメモを削除しますか？")) return;
  try {
    updateCollection(notes.filter(note => note.id !== selected.id));
    showEditor(null, true);
    notify(storageAvailable ? "メモを削除しました。" : "画面の一覧から削除しました。");
  } catch (error) { notify(error.message); }
});

$("export").addEventListener("click", () => {
  download("markdown-memos.json", serialize(notes, 2) + "\n", "application/json");
  memoryOnlyChanges = false;
  notify(isDirty() ? "一覧を書き出しました。編集中のメモは保存してから書き出してください。" : "一覧をJSONに書き出しました。");
});

$("import").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > maxBytes) throw new Error("JSONは1 MiB以下にしてください。");
    const imported = parse(await file.text());
    const existing = new Map(notes.map(note => [note.id, note]));
    const additions = [];
    for (const note of imported) {
      const old = existing.get(note.id);
      if (!old) additions.push(note);
      else if (JSON.stringify(old) !== JSON.stringify(note)) {
        throw new Error("同じIDで内容の異なるメモがあります。確認してから追加してください。");
      }
    }
    if (additions.length) updateCollection([...notes, ...additions]);
    renderList();
    notify(additions.length + "件を追加しました。同一内容 " + (imported.length - additions.length) + "件。");
  } catch (error) {
    notify("読み込めませんでした。 " + (error instanceof SyntaxError ? "JSONの記述を確認してください。" : error.message));
  }
});

$("backup").addEventListener("click", () => {
  if (brokenStorage) download("markdown-memos-recovery.txt", baseline, "text/plain;charset=utf-8");
});
$("reset").addEventListener("click", () => {
  if (!brokenStorage || !window.confirm("破損した保存領域を初期化しますか？")) return;
  try {
    if (localStorage.getItem(storageKey) !== baseline) {
      throw new Error("保存領域が更新されました。画面を再読込してください。");
    }
    localStorage.removeItem(storageKey);
    baseline = null;
    brokenStorage = false;
    describeStorage();
    notify("保存領域を初期化しました。");
  } catch (error) { notify(error.message); }
});

window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) notify("別の画面で保存領域が変わりました。画面を再読込してください。");
});
window.addEventListener("beforeunload", event => {
  if (!isDirty() && !memoryOnlyChanges) return;
  event.preventDefault();
  event.returnValue = "";
});

initializeStorage();
showEditor(null);
