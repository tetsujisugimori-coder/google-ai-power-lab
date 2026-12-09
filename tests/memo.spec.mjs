import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const key = "google-ai-power-lab:markdown-memos:v1";
const fixture = {
  id: "0123456789abcdef0123456789abcdef",
  title: "記録の見本", body: "桜の開花日", tags: ["観測"], updatedAt: "2026-12-09T22:00:00.000Z"
};

async function create(page, title, body, tags) {
  await page.getByLabel("タイトル", { exact: true }).fill(title);
  await page.getByLabel("タグ（カンマ区切り）").fill(tags);
  await page.getByLabel("本文（Markdown）").fill(body);
  await page.getByRole("button", { name: "メモを保存" }).click();
}

function importNotes(page, payload) {
  return page.getByLabel("JSONファイルを追加する").setInputFiles({
    name: "notes.json", mimeType: "application/json",
    buffer: Buffer.from(typeof payload === "string" ? payload : JSON.stringify({ schema: 1, notes: payload }))
  });
}

async function downloaded(page, button) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: button }).click()
  ]);
  return { name: download.suggestedFilename(), content: await readFile(await download.path(), "utf8") };
}

test("desktop memo actions, preview, filters and reload", async ({ page }) => {
  await page.goto("/memo/");
  await create(page, "公開資料", "# 合成資料\n- 第1便\n**本文** [参考](https://example.com/)", "研究, 手順");
  await expect(page.getByRole("heading", { name: "合成資料" })).toBeVisible();
  await expect(page.locator("#preview strong")).toHaveText("本文");
  await expect(page.locator("#preview").getByRole("link")).toHaveAttribute("href", "https://example.com/");
  await page.getByRole("button", { name: "新規メモ" }).click();
  await create(page, "別のメモ", "別件", "観測");
  await page.reload();
  await page.getByLabel("タイトル・本文・タグを検索").fill("第1便 研究");
  await expect(page.locator("#count")).toHaveText("1 件");
  await page.getByLabel("タグで絞り込む").selectOption("観測");
  await expect(page.locator("#count")).toContainText("ありません");
  await page.getByLabel("タグで絞り込む").selectOption("研究");
  await page.getByRole("button", { name: /公開資料/ }).click();
  await page.getByLabel("タイトル", { exact: true }).fill("公開資料 追補");
  await page.getByRole("button", { name: "メモを保存" }).click();
  await expect(page.getByRole("button", { name: /公開資料 追補/ })).toBeVisible();
  page.once("dialog", dialog => dialog.dismiss());
  await page.getByRole("button", { name: "メモを削除" }).click();
  await expect(page.getByRole("button", { name: /公開資料 追補/ })).toBeVisible();
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "メモを削除" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /公開資料/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /別のメモ/ })).toBeVisible();
});

test("mobile width, keyboard access, and accessible labels", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/memo/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "メモの編集へ移動" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#editor")).toBeFocused();
  await expect(page.getByLabel("本文（Markdown）")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("JSON exchange deduplicates, rejects conflicts atomically, and restores", async ({ page }) => {
  await page.goto("/memo/");
  await importNotes(page, [fixture]);
  await expect(page.locator("#feedback")).toContainText("1件を追加");
  const exported = await downloaded(page, "JSON書き出し");
  expect(exported.name).toBe("markdown-memos.json");
  expect(JSON.parse(exported.content)).toEqual({ schema: 1, notes: [fixture] });
  await importNotes(page, exported.content);
  await expect(page.locator("#feedback")).toContainText("同一内容 1件");
  await importNotes(page, [fixture, fixture]);
  await expect(page.locator("#feedback")).toContainText("同じIDのメモがJSONに複数");
  await importNotes(page, [
    { ...fixture, id: "fedcba9876543210fedcba9876543210", title: "先頭の有効データ" },
    { ...fixture, title: "競合したデータ" }
  ]);
  await expect(page.locator("#feedback")).toContainText("同じIDで内容の異なる");
  await expect(page.getByRole("button", { name: /先頭の有効/ })).toHaveCount(0);
  await importNotes(page, "{");
  await expect(page.locator("#feedback")).toContainText("JSONの記述を確認");
  await page.reload();
  await expect(page.getByRole("button", { name: /記録の見本/ })).toBeVisible();
});

test("local storage denial retains notes for export", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Disabled", "QuotaExceededError"); };
  });
  await page.goto("/memo/");
  await create(page, "一時保管", "入力を維持する", "研究");
  await expect(page.locator("#feedback")).toContainText("JSONを書き出し");
  expect(JSON.parse((await downloaded(page, "JSON書き出し")).content).notes[0].body).toBe("入力を維持する");
});

test("corrupt storage can be exported before explicit reset", async ({ page }) => {
  await page.goto("/memo/");
  await page.evaluate(key => localStorage.setItem(key, "{"), key);
  await page.reload();
  await expect(page.getByRole("button", { name: "保存領域を初期化" })).toBeVisible();
  await create(page, "破損の検査", "入力保持", "研究");
  await expect(page.locator("#feedback")).toContainText("破損データを退避");
  expect((await downloaded(page, "破損データを退避")).content).toBe("{");
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "保存領域を初期化" }).click();
  await expect(page.getByLabel("本文（Markdown）")).toHaveValue("入力保持");
  await page.getByRole("button", { name: "メモを保存" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /破損の検査/ })).toBeVisible();
});

test("stale writes preserve other tabs and keep the editor content", async ({ page, context }) => {
  await page.goto("/memo/");
  const other = await context.newPage();
  await other.goto("/memo/");
  await create(page, "先に保存", "先の版", "研究");
  await create(other, "後の編集", "後の版", "研究");
  await expect(other.locator("#feedback")).toContainText("別の画面でデータが更新");
  await expect(other.getByLabel("本文（Markdown）")).toHaveValue("後の版");
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).notes[0].title, key)).toBe("先に保存");
});

test("offline file page keeps literal markup and rejects non-HTTP links", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("portal/memo/index.html")).href);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Markdownメモ");
  await page.getByLabel("本文（Markdown）").fill([
    "# ローカル", "<b>タグのサンプル</b>", "![添付](https://example.com/icon.png)",
    "[非HTTP](javascript:void%200)", "[HTTPS](https://example.com/)",
    "1. 番号つき", "> 引用", "```text", "**コード**", "```"
  ].join("\n"));
  const preview = page.locator("#preview");
  await expect(preview).toContainText("<b>タグのサンプル</b>");
  await expect(preview.locator("b, img")).toHaveCount(0);
  await expect(preview.getByRole("link")).toHaveCount(1);
  await expect(preview.locator("ol li")).toHaveText("番号つき");
  await expect(preview.locator("blockquote")).toHaveText("引用");
  await expect(preview.locator("pre code")).toHaveText("**コード**");
});
