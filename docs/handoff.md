# AI間作業引継ぎ規約

Work Cloud / Work Local、Codex Cloud / Local、Antigravity、Gemini、八兵衛、所有者がGitHub上で作業IDを引き継ぎます。担当が交代する場合、既存担当が書込みを止め、引継ぎログに次の担当と対象HEADを記入してから交代します。同時作業は別ブランチ、別作業IDで開始し、変更をDraft PRから統合します。

1. 対象Issue、最新main、作業担当・既存PRを照合。引継ぎ元のブランチを直接編集する前に、担当とHEAD/treeが合っていることを確認する。
2. HEAD/treeと再現コマンドで成果物を復元する。対話ログの所在に依存せず、入力試料、結果、未完了事項を読み戻す。
3. 差分、試験ID、証拠、承認範囲、再開条件を追記。パッチを別ブランチに取り込んだ場合は新HEAD/treeを記録する。

| AI面 | 指示の入口 | 根拠・状態 |
| --- | --- | --- |
| Codex | `AGENTS.md`、階層化・overrideの詳細は公式に従う | [公式](https://developers.openai.com/codex/guides/agents-md)。Cloud/Local差の実測待ち |
| Antigravity | `AGENTS.md`、`GEMINI.md`、`.agents/rules/` | [公式](https://antigravity.google/docs/rules-workflows/)。App/IDE/CLI/Remote Agentsごとの適用範囲を照合して実機で確認 |
| Work・八兵衛・Gemini Web・AI Studio | GitHubの共通指示と引継ぎへのリンクを入力時に明示 | 自動読み込みや優先順位は未実測。Gemini WebとGemini CLIの扱いは別 |
| 所有者 | Issue、PR、引継ぎ記録、試験票 | 実機報告は端末・環境・操作・結果・試験IDを付ける |

## 引継ぎ票

| 項目 | 値 |
| --- | --- |
| 作業ID / 担当 / 環境 / モデル / 使用ツール | |
| 契約、追加費用条件、承認範囲 | |
| 対象ブランチ / HEAD / tree | |
| 作業目的 / 実施内容 / 完了 / 未完了 | |
| 試験ID・結果 / 不具合ID | |
| 証拠（公開ID・固定版） | |
| 次工程 / 承認待ち / 再開条件 | |
