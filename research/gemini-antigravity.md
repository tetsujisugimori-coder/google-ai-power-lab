# D・E GeminiとAntigravityの機能調査

## Gemini

| 機能 | 公式または確認方法 | 第1次の実行 |
| --- | --- | --- |
| 対話・推論・検索 | 設定画面のモデル名を控え、同一質問で根拠と表示モデルを比較 | 未実施 |
| Deep Research | 計画・Google検索と選択資料・出典開き直しを記録 | 未実施 |
| ファイル・画像 | 合成A/Bと合成画像を添付し、版違いと根拠のページ・欄を特定 | 未実施 |
| 文書・コード・成果物 | 同じ課題で文書・コード生成、保存・取得、開き直しを測定 | 未実施 |
| Drive・Workspace | 接続アプリの表示と書込み承認、組織制約を試験 | 未実施 |
| 履歴・コンテキスト・継続 | 同一会話と新規会話、同じファイル、同じプロンプトで比較。復元できる情報を記録 | 未実施 |

[Gemini制限](https://support.google.com/gemini/answer/16275805) · [Deep Research](https://support.google.com/gemini/answer/15719111) · [添付](https://support.google.com/gemini/answer/14903178) · [接続アプリ](https://support.google.com/gemini/answer/13695044)

## Antigravity

| 観測対象 | 公式仕様・確認方法 | 測定すること |
| --- | --- | --- |
| App、エディタ、エージェント管理 | App・IDE・CLI・Webを機能表で区別 | 実機の導入版、作業表示と切替、工程・承認・成果物への操作数 |
| ターミナル、ブラウザ、ファイル | 実行場所、ブラウザ面、権限設定を見比べる | 合成フォルダーでファイル作成、ブラウザ確認、承認、履歴 |
| Git・GitHub・PR | ローカルはGit差分と資格情報、Remote Agentsは連携レポを記録 | まず合成repoにローカルコミット。承認された試験リポジトリがあればDraft PR |
| 複数エージェント、実行計画 | 提供面ごとの機能と実行場所を確認 | 同じ計画を個別サブタスクにし、作業時間・衝突・証拠を記録 |
| 権限、サンドボックス | エージェント権限とターミナルサンドボックスを確認 | 合成ワークスペース内の承認と拒否、読み書き対象、版。実アカウントの秘密ファイルは試料にしない |
| コンテキスト、履歴、中断・再開・復旧 | 履歴、計画・差分・成果物を保存し、回線断とPCスリープを個別に試す | 再接続時間、セッションIDの同一性、未承認操作、同じHEADから再開できたか |
| Remote Control | 同一Googleアカウント、Windows側で設定を有効化、スマホWebでホストを選択 | 設定表示、iPhone Safari/Chrome、Wi-Fi/携帯回線、通知、承認、ホスト状態 |
| Remote Agents | Google管理クラウド、個人Pro/Ultraに段階提供、GitHub/Drive/アップロード、Plusは対象外 | 第1次は公開仕様を記録。Plusでクラウド作業を実行した扱いにしない |
| SSH | 既存の対応Linuxホストでの作業方式 | Remote Control・Remote Agentsと別行で比較。実測は第2次以降 |

Webは [Antigravity Remote Control](https://antigravity.google.com/) が導線。公式ガイドは携帯ホーム画面追加で完了・入力待ち通知を案内しています。ホスト停止中の実行と、携帯のみ切断した場合の継続は別条件です。CLIの対話セッションと常駐デーモンにも寿命の差があります。初回はWindows側アプリ設定で試し、OSの常駐設定は変更しません。

[機能表](https://antigravity.google/docs/features/) · [Remote Control](https://antigravity.google/docs/remote-control/) · [Remote Agents](https://antigravity.google/docs/remote-agents/) · [遠隔方式比較](https://antigravity.google/docs/learn/working-remotely/) · [権限](https://antigravity.google/docs/agent-permissions/) · [サンドボックス](https://antigravity.google/docs/sandbox/)
