import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";

const fill = async (page, observation) => {
  await page.getByLabel("根拠の分類").selectOption("synthetic");
  await page.getByLabel("評価結果").selectOption("PASS");
  await page.getByLabel("試験条件").fill("合成テスト");
  await page.getByLabel("観測結果").fill(observation);
};

test("rooms, mobile drafting, history filtering and comparison", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#lab");
  await expect(page.locator(".home-grid a")).toHaveCount(8);
  await page.getByRole("link", { name: /遠隔操作研究室/ }).click();
  await fill(page, "切断前");
  await page.reload();
  await expect(page.getByLabel("観測結果")).toHaveValue("切断前");
  const add = page.getByRole("button", { name: "試験を履歴に追加" });
  await add.click();
  await add.click();
  await expect(page.getByText("この試験票は登録済みです。")).toBeVisible();
  await fill(page, "復帰後");
  await add.click();
  const older = page.getByLabel("比較元の試験");
  const newer = page.getByLabel("比較先の試験");
  await older.selectOption({ index: 1 });
  await newer.selectOption({ index: 2 });
  await expect(page.locator(".phase-compare")).toContainText("切断前");
  await expect(page.locator(".phase-compare")).toContainText("復帰後");
  await page.getByLabel("履歴の根拠").selectOption("measured");
  await expect(page.getByText("該当する試験票はありません。")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("JSON export, legacy import, duplicate refusal, and invalid import without data loss", async ({ page }) => {
  await page.goto("/#devices/IP-02");
  await page.getByLabel("行った操作・結果・未確認事項").fill("旧版試験の観測");
  await page.goto("/#lab/remote");
  await page.getByRole("button", { name: "同じブラウザの第1次下書きを追加" }).click();
  await expect(page.getByText("旧版試験の観測")).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"), page.getByRole("button", { name: "全履歴をJSONで保存" }).click()
  ]);
  const exported = await readFile(await download.path());
  const input = page.getByLabel("履歴または第1次試験票JSONを読み込む");
  await input.setInputFiles({ name: "history.json", mimeType: "application/json", buffer: exported });
  await expect(page.getByText("0件の履歴を読み込みました。")).toBeVisible();
  await input.setInputFiles({ name: "broken.json", mimeType: "application/json", buffer: Buffer.from("{") });
  await expect(page.getByText(/取り込めませんでした。/)).toBeVisible();
  await expect(page.getByText("旧版試験の観測")).toBeVisible();
  await page.reload();
  await expect(page.getByText("旧版試験の観測")).toBeVisible();
});

test("storage write rejection keeps draft and still offers JSON", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Denied", "QuotaExceededError"); };
  });
  await page.goto("/#lab/compare");
  await fill(page, "メモリ上の観測");
  await page.getByRole("button", { name: "試験を履歴に追加" }).click();
  await expect(page.getByText(/ブラウザに保存できません/)).toBeVisible();
  await page.getByRole("link", { name: "第2次研究室一覧" }).click();
  await page.getByRole("link", { name: /AI比較実験室/ }).click();
  await expect(page.getByLabel("観測結果")).toHaveValue("メモリ上の観測");
  const [download] = await Promise.all([
    page.waitForEvent("download"), page.getByRole("button", { name: "編集中の試験票をJSONで保存" }).click()
  ]);
  expect(JSON.parse(await readFile(await download.path(), "utf8")).draft.values.observed).toBe("メモリ上の観測");
});

test("old invalid records remain intact and skip link preserves route", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("google-ai-power-lab:ticket:v1:IP-02", '{"schema":99}'));
  await page.goto("/#devices/IP-02");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(page).toHaveURL(/#devices\/IP-02$/);
  await expect(page.getByText(/下書きを読み込めませんでした/)).toBeVisible();
  await page.getByLabel("行った操作・結果・未確認事項").fill("新しい入力");
  expect(await page.evaluate(() => localStorage.getItem("google-ai-power-lab:ticket:v1:IP-02"))).toBe('{"schema":99}');
});

test("corrupt history is exported and only reset after separate recovery", async ({ page }) => {
  await page.goto("/#lab/remote");
  await page.evaluate(() => localStorage.setItem("google-ai-power-lab:trials:v2", "{broken"));
  await page.reload();
  await expect(page.getByText(/ブラウザの履歴を読み込めません/)).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"), page.getByRole("button", { name: "読めない保存データをJSONで取得" }).click()
  ]);
  expect(await readFile(await download.path(), "utf8")).toBe("{broken");
  await page.getByRole("button", { name: "元データを退避して空の履歴を開始" }).click();
  await expect(page.getByText(/空の履歴を開始しました/)).toBeVisible();
  const raw = await page.evaluate(() => {
    const key = Object.keys(localStorage).find(item => item.startsWith("google-ai-power-lab:trials:v2:recovery:"));
    return [localStorage.getItem(key), localStorage.getItem("google-ai-power-lab:trials:v2")];
  });
  expect(raw).toEqual(["{broken", null]);
  await fill(page, "復旧の観測");
  await page.getByRole("button", { name: "試験を履歴に追加" }).click();
  await expect(page.getByText("復旧の観測", { exact: true })).toBeVisible();
});

test("unreadable draft stays intact and unfinished results can be exported and imported", async ({ page }) => {
  await page.goto("/#lab/remote");
  await page.evaluate(() => localStorage.setItem("google-ai-power-lab:trials:v2:draft:remote", '{"schema":99}'));
  await page.reload();
  await expect(page.getByText(/元データを保持しています/)).toBeVisible();
  await page.getByLabel("評価結果").selectOption("PASS");
  await page.getByLabel("観測結果").fill("条件欄には未入力");
  expect(await page.evaluate(() => localStorage.getItem("google-ai-power-lab:trials:v2:draft:remote"))).toBe('{"schema":99}');
  const [download] = await Promise.all([
    page.waitForEvent("download"), page.getByRole("button", { name: "編集中の試験票をJSONで保存" }).click()
  ]);
  const buffer = await readFile(await download.path());
  expect(JSON.parse(buffer).draft.values.observed).toBe("条件欄には未入力");
  await page.getByRole("button", { name: "元の下書きを退避して保存を再開" }).click();
  await page.getByLabel("観測結果").fill("書き換え");
  await page.getByLabel("試験票の下書きJSONを開く").setInputFiles({ name: "draft.json", mimeType: "application/json", buffer });
  await expect(page.getByLabel("観測結果")).toHaveValue("条件欄には未入力");
  await page.getByRole("button", { name: "試験を履歴に追加" }).click();
  await expect(page.getByText(/条件と観測を記録してください/)).toBeVisible();
});
