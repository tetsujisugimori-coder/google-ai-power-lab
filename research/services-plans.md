# B・C Google AIサービス全体像と契約条件

照合日 2026-12-10 JST。提供主体は下表すべてGoogle。地域、年齢、アカウント、組織管理、言語に個別条件があります。各WebのサポートブラウザやiOS最小版を公式資料・実UIで確認できなかった場合は要確認としました。

| サービス・公式入口 | 用途と連携 | OS・ブラウザ・携帯 | 実行場所・API・地域条件 |
| --- | --- | --- | --- |
| [Gemini](https://gemini.google.com/) | 対話・推論・ファイル分析、接続アプリでDrive等 | WindowsのWeb、iOS/Android公式アプリ。Chrome/Edge/Safariの機能差は実機対象 | モデルはクラウド。Geminiアプリの利用条件とDeveloper APIは個別。日本・日本語の機能別表示を採取 |
| [Gemini Deep Research](https://support.google.com/gemini/answer/15719111) | 調査計画、Web・指定資料、出典付き文書 | WebとiOS/AndroidのGemini。添付と出力の機能差は実機対象 | クラウド。アプリの機能枠を参照。APIでの類似機能は同一条件としない |
| [Google Antigravity](https://antigravity.google/) | App・IDE・CLI・Web、エージェント、GitHub、開発ツール | Windows/macOS/Linuxは入口別の配布条件。iPhoneはRemote Control等のWeb導線 | ローカルのツール実行、対応クラウド実行、Remote Control、SSHを区別。モデルと枠は個人プラン、地域・規約に依存。CLI/SDK経路は[公式機能表](https://antigravity.google/docs/features/) |
| [Google AI Studio](https://aistudio.google.com/) | プロンプト試作、構造化出力、アプリ制作・プレビュー | Web。Windows Chrome/Edgeを初回対象。iPhoneでの編集範囲は未確認 | 推論はクラウド。StudioからDeveloper APIの開発資料へ。国・地域の提供は[地域一覧](https://ai.google.dev/gemini-api/docs/available-regions) |
| [Gemini Developer API](https://aistudio.google.com/docs/get-started) | SDK/RESTでアプリから推論、画像・文書、ツール | SDK/RESTが動く開発環境。携帯はクライアント用途 | コードはローカル等、推論はネット経由。モデル、課金区分、プロジェクト、対応地域に依存 |
| [Gemini Notebook（旧NotebookLM）](https://notebook.google/) | 資料横断分析、要約、出典、学習支援、音声概要 | Web・iOS/Android公式アプリ。携帯の入出力制限を確認 | クラウド。個人版の公開汎用APIは今回未確認。業務版との契約差は別調査 |
| [Google Drive](https://drive.google.com/) | 保存、版管理、取得、Docs等とAI連携 | Webと公式アプリ、Windows向け同期も別経路 | ストレージはクラウド。同期・取得ファイルはローカルにも存在。Drive APIとアクセス権・組織条件あり |
| [Google Workspace](https://workspace.google.com/solutions/ai/) | Gmail・Docs・Sheets・Slides・Calendar、製品内AI | 主にWeb・製品別公式アプリ。AIの表示は機能・アプリ別 | クラウド。各製品APIとAI利用枠は別。個人Google AIプランと業務契約の扱いを分離 |

## 日本の個人アカウント向け公開比較

| 項目 | 無料 | Plus | Pro | Ultra |
| --- | --- | --- | --- | --- |
| 月額 | AI追加契約なし | 日本公開ページで金額を取得できず、個別契約未確認 | 日本公開ページで金額を取得できず | 5x/20xとも日本公開ページで金額を取得できず |
| Google Oneストレージ | 15 GBまでの標準枠 | 400 GBまたは2 TB | 5 TB | 5x 20 TB、20x 30 TB |
| Geminiアプリ | 標準モデル・枠 | 比較表の使用量上限は標準の2倍 | 標準の4倍 | 5x/20xはPro比の表記 |
| モデル・Deep Research | 基本枠。対象モデルの提供は変動 | 解放されるモデル/Deep Research枠を公式表と画面で照合 | 高いDeep Research上限 | 高い上限・一部視覚化等。プラン差あり |
| Antigravity | 週間枠、基準モデル | Freeと同じ週間枠区分。設定画面で残量確認 | 高い枠、有償・一部トライアルに差 | さらに高い枠。モデルは公式のモデル表に従う |
| Remote Control | 個人アカウント・機能設定を確認 | 契約者の設定表示を実機で確認 | 設定・機能適用を確認 | 設定・機能適用を確認 |
| Remote Agents | 対象外 | 対象外 | 個人向け段階提供 | 個人向け段階提供 |
| Gemini Notebook・Workspace | 製品と地域の提供条件 | 特典あり。個々の配信・上限は実測待ち | 上限と機能に差 | 上限と機能に差。対象外の業務契約も確認 |
| AI Studio・API | モデルと機能別に無料枠 | API無料枠・有料課金は別契約 | 同左 | 同左 |

所有者の2026-12-09加入は申告。月額、容量、プロモーション、請求通貨、モデル名、Deep Researchの残量、Remote Controlスイッチ、Notebook・Workspaceの表示をPL-02で採取します。Google Oneの公開比較と別に、[Google標準ストレージ](https://support.google.com/drive/answer/9312312)・[Gemini利用上限](https://support.google.com/gemini/answer/16275805)、[Antigravityのプラン](https://antigravity.google/docs/plans/)、[Remote Agents](https://antigravity.google/docs/remote-agents/)、[Gemini API料金](https://ai.google.dev/gemini-api/docs/pricing)を照合。月額は動的表示・請求経路差を考慮し、第三者の金額から補完していません。
