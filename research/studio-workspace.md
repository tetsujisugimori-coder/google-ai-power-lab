# F・G AI Studio・API・Notebook・Drive・Workspace

## AI StudioとOpenAI Platform

| 観点 | Google AI Studio / Gemini Developer API | OpenAI Platform | 試験 |
| --- | --- | --- | --- |
| Webでの試作 | モデル、system instruction、推論設定、プロンプト、ファイル、マルチモーダル | Playground等。モデル別に利用条件・設定項目を確認 | 入力を同じにして表示設定、実行、保存/再取得、変更後の差を記録 |
| 構造化出力 | スキーマによる出力。モデルと対応語彙に依存 | Structured Outputs。モデル・対応語彙に依存 | 合成A/Bから `stop_count` と `monthly_yen` を抽出。必須型・値を照合 |
| Function Calling | 説明と引数定義、アプリが実行・結果を返す形 | toolsで呼び出し候補、アプリが実行・結果を返す形 | 合成 `lookup_route` の候補を確認。外部書き込みを伴うツールは設定しない |
| SDK/REST | Google Gen AI SDK等、Google Cloudプロジェクト・APIキー管理 | 公式SDKとResponses API、プロジェクト別の鍵と権限 | ローカルの試料検査を先行。API実行は価格区分と鍵を確認できる場合に限定 |
| アプリ制作 | Buildのプレビュー、保存と再オープン | UI付き試作は別の開発環境も含め工程を計測 | 合成台帳ビュー。デプロイと追加有料機能を除外 |
| 費用・データ利用 | 無料枠/有料枠はモデル・プロジェクト別。無料サービスは地域別例外を含む規約でデータ利用条件を確認 | API課金とChatGPT契約は別。プラットフォーム公式料金・データ条件を個別確認 | プロジェクト画面で価格区分の確認が取れなければ呼び出しを保留 |

[Google AI Studio手順](https://aistudio.google.com/docs/ai-studio-quickstart) · [Gemini API 開発資料](https://aistudio.google.com/docs/get-started) · [料金](https://ai.google.dev/gemini-api/docs/pricing) · [規約](https://ai.google.dev/gemini-api/terms) · [APIキー](https://ai.google.dev/gemini-api/docs/api-key) · [OpenAI API料金](https://openai.com/api/pricing/) · [OpenAI構造化出力](https://developers.openai.com/api/docs/guides/structured-outputs) · [OpenAIツール呼び出し](https://developers.openai.com/api/docs/guides/function-calling)

初回はWebの合成入力とローカル検証器に限定。鍵発行、新規API呼び出し、有料プロジェクト有効化、デプロイは未実施。モデル応答を保存する場合も個人データ、プロジェクト認証情報、APIキーは含めません。

## Gemini Notebook（旧NotebookLM）

合成A・Bを登録し、どちらの資料に運行本数訂正があるかを尋ねます。回答内の出典を開き、該当箇所、要約、横断分析、音声概要の利用と保存を記録します。iPhoneはソース種類・入力経路・音声と取得の差を個別に観測。教材化では回答・出典・文面の精査を実施し、題材を教材担当へ渡します。ChatGPT Projectsとは参照範囲、引用から原文へ戻る手間、継続会話、成果物を比較します。

[名称変更](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/) · [iPhone/iPad仕様](https://support.google.com/googlebook/answer/16164461?co=GENIE.Platform%3DiOS) · [ChatGPT Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)

## Drive・Workspace

| 製品 | 観測課題 |
| --- | --- |
| Drive | 合成ZIPを検索、取得。Drive Web、iPhoneアプリ、ChatGPT接続からの取得を経路別に試験。直接取得のサイズとSHA-256を実測し、対象版ID・アクセス主体・閲覧/取得/削除権限を記録 |
| Gmail | 合成受信文から要点・返信案。送信は試験対象外 |
| Docs | 合成資料の要約と下書き、引用確認、ダウンロード経路 |
| Sheets | 合成CSVの計算根拠、セル参照、集計結果 |
| Slides | 合成資料の3枚構成の候補、書き出し導線 |
| Calendar | 記入済みの合成スケジュールを読んで空き時間を抽出する手順。実予定変更は試験対象外 |

Google形式とアップロードしたZIPでは版保持の仕組みが異なります。原物の候補先評価は長期保持の運用責任、誤削除からの復元、別主体の拒否確認、直接取得後の固定版照合を含めます。固定中央台帳でDrive認定は確認できず、#7に候補の比較を整理。正式認定は中央側へ提出する観測が揃った時点で扱います。

[Driveの版と履歴](https://support.google.com/drive/answer/2409045) · [Drive APIファイル資源](https://developers.google.com/workspace/drive/api/reference/rest/v3/files) · [Workspace AI](https://workspace.google.com/solutions/ai/) · [Gemini接続アプリ](https://support.google.com/gemini/answer/13695044) · [固定中央台帳](https://github.com/tetsujisugimori-coder/git-preservation-gate/blob/a70286b2ba68e811d460b14bd00f2a4a073160e9/docs/v0.4.0/registry.md)
