import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("desktop search, filters, provenance and navigation", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "研究台帳" }).click();
  await page.getByLabel("資料を検索").fill("Ｒｅｍｏｔｅ Ｃｏｎｔｒｏｌ");
  await page.getByLabel("研究状態").selectOption("公式仕様確認済み");
  await page.getByLabel("根拠の分類").selectOption("official");
  await page.getByRole("link", { name: "Remote Control｜Windowsの作業をiPhoneから操作" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Remote Control");
  await expect(page.getByRole("link", { name: "Antigravity Remote Control" })).toHaveAttribute("href", /remote-control/);
  await page.getByRole("link", { name: "研究台帳へ戻る" }).click();
  await page.getByLabel("資料を検索").fill("missing-record-123");
  await expect(page.getByRole("status")).toContainText("該当する資料はありません");
  expect(errors).toEqual([]);
});

test("mobile draft persistence and downloaded trial ticket", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#devices/IP-02");
  await page.getByLabel("試験結果").selectOption("PARTIAL");
  await page.getByLabel("実施日時・機種・OS・ブラウザ／アプリ版・回線").fill("合成 iPhone / Wi-Fi");
  await page.getByLabel("行った操作・結果・未確認事項").fill("ホスト選択を観測");
  await page.reload();
  await expect(page.getByLabel("試験結果")).toHaveValue("PARTIAL");
  await expect(page.getByLabel("行った操作・結果・未確認事項")).toHaveValue("ホスト選択を観測");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "試験票をJSONで保存" }).click()
  ]);
  expect(download.suggestedFilename()).toBe("IP-02.json");
  const result = JSON.parse(await readFile(await download.path(), "utf8"));
  expect(result).toMatchObject({ id: "IP-02", result: "PARTIAL", observed: "ホスト選択を観測" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("storage failure and missing record are announced", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Denied", "SecurityError"); };
  });
  await page.goto("/#devices/WIN-01");
  await page.getByLabel("行った操作・結果・未確認事項").fill("保存失敗対照");
  await expect(page.getByRole("status")).toContainText("自動保存できません");
  await expect(page.getByLabel("行った操作・結果・未確認事項")).toHaveValue("保存失敗対照");
  await page.goto("/#devices/DOES-NOT-EXIST");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("資料が見つかりません");
});

test("keyboard access and accessibility checks", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "本文へ移動" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.goto("/#devices/IP-01");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("local file entry point opens offline", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("portal/index.html")).href + "#antigravity/AG-02");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Remote Control");
});
