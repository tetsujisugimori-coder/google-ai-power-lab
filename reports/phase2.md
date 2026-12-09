# 第2次 Google AI実証研究 M〜Z

総合はPARTIAL、第1次・第2次正式受入とマージ・公開はHOLD。Hybrid実施を想定したが、今回はWork Cloudで実行し、ギャラリア、iPhone、認証後Google AIの残件を[所有者試験票](../research/phase2-device-trials.md)に引き渡す。Google AIのサービス間も正規画面・連携コネクタ・合成対照を区別する。

| 工程 | 判定・実施結果 | 実行環境・担当・ツール |
| --- | --- | --- |
| M | PARTIAL。#8の39ファイル、固定HEAD/tree、CI原ログ、Library ZIPを別担当のcloneで照合。旧下書き上書きP2、スキップ時リンク喪失とZIP参照切れP3を確認。正常系は限定技術PASS、正式受入HOLD | Work Cloud別担当・別clone。同一共有環境。Git、Actions、Library、Node、Playwright |
| N | PARTIAL。日本向け公開表を調査。請求額、更新日、契約容量、実効モデル・枠・特典は未確認 | Cloud調査担当、Google公式一次資料 |
| O | 未実施。WIN-01cの試験票と安全な作業領域の手順を用意 | 実機担当の接続待ち。Cloud担当が準備 |
| P | 実機未実施。回線・タブ・ロック・スリープ・完了/承認通知・復帰を個別化。試験用ホスト記録はLinux PowerShell 7.6.0合成対照5/5 | Cloud担当、PowerShell。WindowsとiPhoneは未接続 |
| Q | PARTIAL。A/Bと期待値を固定、ChatGPT Work Cloudで資料照合1回。Gemini、反復、専用画面・速度比較は未実施 | Cloud研究担当、合成資料・Work |
| R | PARTIAL。公開入口からGoogleログイン要求を確認。Studioの認証後生成・持ち出しはHOLD。Work Cloudで比較用メモアプリを制作 | Cloud制作担当、Git、Node、Playwright、Cloudブラウザー |
| S | 合成対照PASS、実API HOLD。Gemini/OpenAI形式で構造化、部分SSE、429/503、入力・ツール等を検証 | Cloud API担当、Node。キー参照・実API・追加課金0 |
| T | PARTIAL。隔離した合成資料のDrive/Workspace操作を実施。Notebook・Gemini経由の操作未実施。正式原証拠認定HOLD | Cloud Google連携担当、Drive・Workspaceコネクタ |
| U | PARTIAL。9環境の比較票。初回1環境、評価項目と未実施を記録。総合順位なし | Cloud制作担当、合成入力、Playwright |
| V | PARTIAL。固定版と引継ぎ票の再開をCloudで試行。製品間6経路は未実施 | Cloud別担当、Git、Node |
| W | 実装PASS（ローカル検証）。8研究室、履歴の比較・絞り込み・JSON入出力、保存拒否・重複・破損、旧版を保護 | Cloud実装担当、Node、Playwright、Axe |
| X | 照合した10研究先の既存課題を優先。実測・未確認・教材候補を区別し、投稿結果は第2次Draft PRに記録 | Cloud研究担当、GitHubコネクタ |
| Y | ブラウザー・単体・配布再現を検査。正式CI・独立技術審査・固定版の値はDraft PRを参照 | Cloud担当と別審査担当、Node、Playwright、Python、GitHub Actions |
| Z | 第1次を基点に第2次だけの差分になるDraft PRとWindows確認版を用意。マージと公開HOLD | Cloud担当、Git、GitHubコネクタ、Library |

## 第3次の優先順

1. Plus実効条件とWIN-01cを確認。利用可能ならIP-02aと携帯通信断、Windowsスリープを順に試し、PCのログと照合する。
2. 同じA/BでGeminiとGemini Notebookの出典を照合。各3回を目標にし、会話と資料の再開操作を別に採取する。
3. Studioの認証後にMarkdownアプリの初回制作→修正→エクスポートを試す。出力コードからAntigravityの引継ぎを試し、Work Cloud対照と指示数や要件充足を比較する。
4. 無料の実APIを使用できる範囲と承認を確定した後に、合成応答対照から実APIへ拡張する。中央判断後のDrive保全は今回の合成研究と別に扱う。

[事前の固定版](https://github.com/tetsujisugimori-coder/google-ai-power-lab/pull/8) · [共通比較](../benchmarks/phase2.md) · [公式仕様](../research/phase2-official.md) · [保全](../evidence/phase2.md) · [引継ぎ](../handoffs/phase2.md)
