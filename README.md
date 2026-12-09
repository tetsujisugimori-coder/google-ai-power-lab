# Google AI Power Lab

Gemini、Antigravity、Google AI Studioを中心に、GoogleのAIを個人開発と業務にどう使えるかを調べます。Google AI Plusを起点とし、研究記録の正本はこのGitHubリポジトリです。

## 使い始める

1. Windows確認ZIPを展開して `START.cmd` を開くか、チェックアウトの `portal/index.html` をブラウザで開きます。追加ランタイムは不要です。
2. ポータルの「Antigravity」から「Remote Control」、続いて「Windows・iPhone環境比較」から試験票を開きます。条件と結果をJSONに保存できます。
3. GeminiやGemini Notebookの最初の資料分析には [合成試料A](benchmarks/fixtures/source-a.md) と [合成試料B](benchmarks/fixtures/source-b.md) を使用します。

## 第1次の資料

| 内容 | 資料 |
| --- | --- |
| 研究報告・進捗 | [第1次報告](reports/phase1.md)、[研究方針・ロードマップ](docs/roadmap.md)、[台帳](docs/registers.md) |
| 公式仕様 B〜G | [サービス全体・契約条件](research/services-plans.md)、[Gemini・Antigravity](research/gemini-antigravity.md)、[AI Studio・API・Notebook・Drive・Workspace](research/studio-workspace.md) |
| 実機 H | [Windows・iPhone比較と試験票](research/device-trials.md) |
| 予備比較 I | [課題集と採点](benchmarks/protocol.md) |
| ポータル J | [起動・更新](portal/README.md) |
| 引継ぎ K | [規約](docs/handoff.md)、[初回引継ぎ](handoffs/phase1.md) |
| 審査・保全 L | [技術審査](reports/technical-review.md)、[証拠・CI](evidence/phase1.md)、[保全方針](docs/preservation.md) |

`node --test tests/registry.test.mjs` で台帳・リンク・合成試料を検査できます。ブラウザ回帰は `npm ci` → `npx playwright install --with-deps chromium webkit` → `npm run test:browser`。第1次はDraft PRでレビューします。

## 第2次の確認版

研究室一覧から8つの研究室を開き、試験票の下書きと複数回の結果を記録できます。既存の第1次試験票は元のURLのまま使用でき、JSONまたは同じブラウザーの下書きから移行できます。ポータルの「アプリ制作工房」に比較用のMarkdownメモ管理アプリを収録しています。

- [第2次研究・作業ログ](reports/phase2.md)
- [公式仕様と確かめるべき契約表示](research/phase2-official.md)
- [所有者向け Windows・iPhone 試験手順](research/phase2-device-trials.md)
- [共通比較課題](benchmarks/phase2.md)・[API 対照](benchmarks/api/README.md)・[引継ぎ票](handoffs/phase2.md)
- [第2次 CI・保全](evidence/phase2.md)
