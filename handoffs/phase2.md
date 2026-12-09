# 第2次 引継ぎ票と再開試行

目的は固定版と証拠だけで、会話を知らない後任が検証を再開できるか確認すること。関連 [Codex-Orchestration-Lab #24](https://github.com/tetsujisugimori-coder/Codex-Orchestration-Lab/issues/24) の環境識別・変更検知と、既存の [引継ぎ規約](../docs/handoff.md) を使う。実行主体と承認、機能の成否、保全完了を別々に確認する。

## HO-01 既存記録だけでの再開

- リポジトリ `https://github.com/tetsujisugimori-coder/google-ai-power-lab.git`。
- 参照ブランチ `research/phase1-foundation`、第1次固定HEAD `3cb0046bbfc91c6f5af7ef6950f1343620320a20`、tree `c3c1d68cf52acddc2caab8820567b11192f823e8`。作業先は読取専用の新規clone。
- 実装済みは第1次ポータルと合成台帳。Plus実機、遠隔操作、Studio生成は別試行。第1次のCI [48367209972](https://github.com/tetsujisugimori-coder/google-ai-power-lab/actions/runs/48367209972) と固定版 [PR #8](https://github.com/tetsujisugimori-coder/google-ai-power-lab/pull/8) が証拠参照。
- Node 24。`git fetch origin refs/pull/8/head`、`git switch --detach <固定HEAD>`、`git rev-parse HEAD HEAD^{tree}`。`npm ci` → `npm test`。`portal/index.html`を開く。既存資料から、合成Bの金額と、最初に必要なWindows実機IDを確認する。
- 前任者の会話を参照しない。作業環境・時刻・確認した値・未完了を記録。HEAD/tree不一致、課金・認証情報・アカウント設定・既存ファイル書込みを求められた時点で停止。

## HO-02 異なる製品への引継ぎ票

受領者、作業ID、目的・要件、環境/版/モデル、正本URL、担当ブランチ、base・HEAD・tree、取得日時、実装済み／未完了、既知の不具合、試験・起動コマンド、証拠の公開ID、権限・承認、次の操作一つ、停止条件を記入する。既存の作成者は書込みを終了してから引き渡す。確認環境が異なる場合は再試験の結果を新しい行へ記録する。

候補は Studio→Antigravity、Antigravity→Codex CLI、Antigravity→ChatGPT Work、Gemini→VS Code Agents window、ChatGPT Work→Antigravity、八兵衛→Antigravity。各経路とも未実施。第一候補はStudioの持ち出しコードをAntigravityが取得し、修正前の試験を再現してから別ブランチで修正する経路。

## HO-01 の観測 2026-12-10 JST

別Work Cloudエージェントが会話を参照せず、別cloneで64秒。固定HEAD/tree一致、Node 24.22.3でnpm ci成功、単体8/8、WPE WebKit 26.5でローカル入口とRemote Control詳細を確認。システムChromiumラッパーの実体欠落を記録。Bの3,000円、WIN-01cという次の作業を再現し、追跡ファイル変更0。HO-01はPASS。製品横断のHO-02は未実施。
