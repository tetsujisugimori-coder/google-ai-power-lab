# 第2次公開仕様の照合

確認日 2026-12-10 JST。実行主体は第2次の公開資料調査担当。実行環境はWork Cloud、使用ツールは公開Web検索・各社の公式資料。以下は公式資料から確認した仕様で、契約者の利用可否・残量・速度・実機挙動の判定は未実施。

## N・Q｜Google AI PlusとGemini

| 項目 | 公式資料で確認した内容 | 所有者画面・実機で確認する内容 |
| --- | --- | --- |
| 料金・更新 | 日本向け公開比較ページの取得結果では月額の数値を確認できなかった。2026-01-28の日本提供開始記事では月1,200円、当時の基本容量200 GBと案内。歴史値として扱う。別の日本語表示ページにある2 TB・月額9.99米ドルを日本円の現行価格には使わない。[日本向けプラン表](https://one.google.com/intl/ja_jp/about/google-ai-plans/) · [国内開始記事](https://blog.google/intl/ja-jp/company-news/technology/google-ai-plus/) · [別のプラン表示](https://one.google.com/about/plans?g1_landing_page=&hl=ja-JP) | Google Oneの管理画面で通貨・月払い／年払い・更新日・割引の有無を確認する。所有者個別の請求情報はGitHub、ログ、配布ZIPに転記しない。 |
| ストレージ | 日本向けのPlus比較ページは400 GB、Google Oneヘルプは契約によって400 GBまたは2 TBと案内。Googleドライブ、Gmail、Googleフォトで共有する。[Plusヘルプ](https://support.google.com/googleone/answer/16548195?hl=ja-JP) · [日本向けプラン表](https://one.google.com/intl/ja_jp/about/google-ai-plans/) | 合計容量と空き容量を確認する。家族共有・既存契約・提供地域の条件が異なる場合は個人を特定しない形で記録する。 |
| モデル・上限 | 日本向け現行プラン表はGemini 4 HydrogenとDeep Researchを記載。Gemini利用枠は無契約比2倍というプラン表の案内で、各モデル・機能の固定件数ではない。公開上限ヘルプではタスクの種類や負荷により消費が異なり、上限は変わり得る。[日本向けプラン表](https://one.google.com/intl/ja_jp/about/google-ai-plans/) · [Geminiアプリ上限](https://support.google.com/gemini/answer/16275805?hl=ja-JP) | Windows・iPhoneのモデル選択に現れる表示名、残量・リセット表示、各試験の実測時刻を記録する。利用枠を枯渇させる試験は省く。 |
| 複数媒体・Deep Research | Geminiアプリ上限ヘルプはPlusに画像生成、Nano Banana Proでの画像再生成、動画生成、音楽生成、Deep Researchを掲載する。日本向け現行プラン表はGemini・検索での生成モデルへのアクセス拡大、Notebook拡張、Gemini Tasks、家族共有などを掲載する。対象機能は端末、地域、提供時期に依存する。[Geminiアプリ上限](https://support.google.com/gemini/answer/16275805?hl=ja-JP) · [Deep Research](https://support.google.com/gemini/answer/15719111?hl=ja) · [日本向けプラン表](https://one.google.com/intl/ja_jp/about/google-ai-plans/) | まず各機能の項目表示を確認。その後、無害な共通入力で許可済み範囲のみ実行し、画面確認と成果物取得を別に記録する。Flowの利用可否・クレジットも別欄にする。 |
| Googleアプリ | 日本向け現行プラン表はPlusのGoogleアプリ統合の例にGmailの校正を挙げる。Gemini本体の接続済みアプリと、Docs・Sheets・Slidesの各編集画面のAsk Geminiは別の入口。[日本向けプラン表](https://one.google.com/intl/ja_jp/about/google-ai-plans/) · [Geminiの接続済みアプリ](https://support.google.com/gemini/answer/13695044) · [DocsのAsk Gemini](https://support.google.com/docs/answer/14206696?hl=en) | 読み取り、出典ジャンプ、編集画面のパネル、生成・作成・移動を個別に確認する。業務・教育用Workspaceの機能例を個人Plusに転用して判定しない。 |

## O・P｜Antigravity

- [Antigravityのプラン](https://antigravity.google/docs/plans/)は、個人Plusを無料プランと同じ基礎枠の区分に置き、週次更新・週次制限・Gemini 4 Hydrogenを記載する。モデルと残量はWindowsの設定画面で確認する。定量的な残枠は未確認。
- [Remote Controlのガイド](https://antigravity.google/docs/remote-control/)では、WindowsのSettings → Application → Enable Remote Controlを有効にし、同一アカウントのブラウザーからPCを選ぶ。処理はPC側で行われ、PCは起動状態が必要。通知はモバイルのホーム画面に追加したWebアプリから受け取る方法が案内されている。[遠隔方式の比較](https://antigravity.google/docs/learn/working-remotely/)にはプラン・組織ポリシーによる制限があり、[料金表](https://antigravity.google/pricing/)ではRemote ControlをPro欄に掲載している。個人Plusで設定が表示され、接続・承認まで動作するかはWIN-01cおよびiPhoneで測る。
- [Remote Agents](https://antigravity.google/docs/remote-agents/)はGoogle管理のクラウド環境で処理する。公式上は個人Google AI Pro・Ultraが対象で段階提供、Plusは対象外。PCスリープ中にローカルの処理が継続するかは、Remote Controlの実機試験票に記録する。

## R・S｜AI Studioと二つのAPI

[AI Studio Buildの公式ガイド](https://aistudio.google.com/docs/aistudio-build-mode)には、自然言語からの生成、ライブプレビュー、Codeタブの編集、GitHub連携、ZIP出力がある。Webの既定構成はReactとNode.js。第2次では生成→プレビュー→修正→ZIP取り出し→独立環境での再起動を順に記録する。Build UIで生成・編集する操作と、公開アプリやスクリプトからDeveloper APIを呼ぶ操作は計測経路と権限条件を分ける。

| 確認項目 | Gemini Developer API | OpenAI API |
| --- | --- | --- |
| プロジェクト・資格情報 | Google AI StudioでCloudプロジェクトに紐づく鍵を管理し、実行はサーバー側から。新規鍵・Cloud Billing設定の変更は試験対象外。[API鍵](https://aistudio.google.com/docs/api-key) | OpenAI Platformのプロジェクト鍵をサーバー側で扱う。ChatGPTとAPIの請求は別。対象のPro・BusinessではAPI組織をリンクして利用するクレジットが案内されており、実効残量は組織画面で確認する。[請求](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform) · [対象契約のAPIクレジット](https://developers.openai.com/api/docs/guides/chatgpt-api-credits) |
| 無料・標準従量 | 無料枠のあるモデルはモデル別に確認する。公式表のGemini 4 Hydrogenの標準枠例は100万トークンあたり入力1.50米ドル、出力7.50米ドル。有料出力には思考トークンを含む。[料金](https://aistudio.google.com/docs/pricing#gemini-4-hydrogen) | モデル、処理方式、コンテキスト等に応じた従量料金。使用モデルの入力・キャッシュ入力・出力、ツール料金を公式表の条件別に記録する。[料金](https://developers.openai.com/api/docs/pricing) |
| レート制限・再試行・使用量 | AI Studioで有効な制限を確認する。要求数・トークン数・日次・支出等の制限があり、API鍵を替えても同一プロジェクトの枠は共有される。応答から `usageMetadata` を取得し、エラーと再試行も記録する。[制限](https://aistudio.google.com/docs/rate-limits) · [障害対処](https://aistudio.google.com/docs/troubleshooting) | モデル・組織・プロジェクトの利用条件を確認し、応答の `usage` と制限関連ヘッダーを記録する。ストリームに出力が到達した場合の自動再実行は控える。[制限](https://developers.openai.com/api/docs/guides/rate-limits) · [ストリーミング](https://developers.openai.com/api/docs/guides/streaming-responses) |
| 出力・入力・ツール | ストリーミング、JSON Schemaの対応範囲、インラインやFiles APIを使う入力、関数呼び出しを、試験に使うモデルで確かめる。[API](https://aistudio.google.com/docs) · [構造化出力](https://aistudio.google.com/docs/structured-output) · [Files](https://aistudio.google.com/docs/files) · [関数](https://aistudio.google.com/docs/function-calling) | Responses APIのストリーミング、JSON Schemaの対応範囲、ファイル入力、関数呼び出しを試験する。[構造化出力](https://developers.openai.com/api/docs/guides/structured-outputs) · [ファイル入力](https://developers.openai.com/api/docs/guides/pdf-files) · [関数](https://developers.openai.com/api/docs/guides/function-calling) |
| データ取扱い | 無料サービスは入力・応答を製品改善に使い、人によるレビューが行われ得る。有料サービスは入力・応答を製品改善に使わず、規約違反検知等で限定期間のログを保持し得る。AI Studioの扱いは有効なCloud Billing付きプロジェクトへのアクセス等でも変わる。地域による例外は規約を確認する。[追加利用規約](https://aistudio.google.com/docs/terms) | APIデータは明示的なオプトイン時を除き、学習に使わないと案内されている。監視ログとアプリケーション状態の保持は機能・エンドポイント・組織設定で異なる。[データ管理](https://developers.openai.com/api/docs/guides/your-data) |

試験は合成データを使用し、モデル・出力形式・先頭応答時間・完了時間・要求状態・入出力の使用量を残す。API鍵と請求状態を承認済みの経路で確認できるまでは合成応答のみを用いる。

## T｜Gemini Notebook・Drive・Workspace

Googleは2026-07-16にNotebookLMを**Gemini Notebook**へ改称したと発表した。独立したサービスを維持しつつ、Geminiアプリからもノートブックへアクセスできる。[公式発表](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/)

- [資料登録](https://support.google.com/gemininotebook/answer/16215270)ではGoogle Docs、Sheets、Slides、PDF、テキスト等を選べる。Driveから複数選択でき、対応資料の同期があり、閲覧権限を失うと参照できなくなる。コメントや脚注など取り込まれない要素があるため、原資料と閲覧画面の差も確認する。
- [資料ベースの回答](https://support.google.com/gemininotebook/answer/16179559)には引用箇所の表示がある。[音声概要](https://support.google.com/gemininotebook/answer/16212820)は資料登録後にStudioから生成する。携帯アプリの制約はWeb版と個別に記録する。
- Notebookの資料追加、Gemini本体からのDrive閲覧、Docs・Sheets・Slides各UIでの生成や編集は、権限・試験票を分ける。Driveでの原証拠保全は中央規約に従う。[git-preservation-gate PR #43](https://github.com/tetsujisugimori-coder/git-preservation-gate/pull/43)には合成データ保存の独立照合があり、原証拠の運用認定はHOLDと記録されている。
