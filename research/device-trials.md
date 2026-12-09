# H Windows・iPhoneの比較と実機試験票

| 観点 | Windows 11「ギャラリア」 | iPhone |
| --- | --- | --- |
| アクセスとログイン | Chrome・Edgeのブックマーク、Antigravity App/IDE | Safari、Chrome for iOS、Gemini・Drive・Gemini Notebook公式アプリ。ログインとアカウント選択を経路別に観測 |
| サービス間の移動 | Google Oneの特典一覧、各Webタブ | ホーム画面、アプリ切替、ファイルの共有メニュー。アクセスに要したタップを採取 |
| ファイルと入力 | 選択・ドラッグ、複数タブ、キーボード、取得先フォルダー | ファイルアプリ、写真、ペースト、戻る・タブ再読込、ダウンロード先。ブラウザごとに採取 |
| 成果物とGitHub | 保存・取得・差分・PR、ローカルのGit | PDF/JSON/ZIPの閲覧と取得、GitHubのPR閲覧、Remote Controlから承認しWindowsで実行 |
| 遠隔と通知 | PCの起動・スリープ・接続状態とApp設定 | 同一Googleアカウント・Wi-Fi/携帯回線、再接続と通知、ホーム画面追加を分けて観測 |
| 操作効率 | 1枚の試験票に成功までの時間、操作数、詰まった場所を記録 | 同じ目標と資料で試行し、表示面や入力手段も条件欄に残す |

## iPhone試験票

実機操作者、日時・タイムゾーン、iPhone機種、iOS、ブラウザ/アプリ版、回線、公開可能な証拠IDを記録します。ポータルの **Windows・iPhone環境比較 → IP-01またはIP-02** から入力し、結果はJSONに保存できます。

| ID | 操作 | 合格の判断 | 実測 |
| --- | --- | --- | --- |
| IP-01a | Safari、Chrome、公式アプリからGeminiを開き合成試料を添付 | 読み込み、回答、ファイル取得を記録できる | 未実施 |
| IP-01b | Deep Researchを表示、Gemini Notebookから出典を開く | 機能の表示と根拠の帰属が確認できる | 未実施 |
| IP-01c | Driveの合成ZIPを取得、戻る→再読込で下書き復元、JSON保存 | 取得・再開し、結果が同一 | 未実施 |
| IP-02a | Windows側でRemote Controlを有効化し、Safariで同一アカウントから機器を選ぶ | セッション表示と合成作業の確認 | 未実施 |
| IP-02b | Wi-Fi→携帯回線→一時切断→再接続。Windows端の動作を時刻で照合 | 継続または中断の実際の状態と、同じセッションへの復帰を記録 | 未実施 |
| IP-02c | ホーム画面追加、合成書込みの承認待ち・完了それぞれの通知を試す | 通知、時刻、承認結果と合成ファイルの状態を照合 | 未実施 |
| IP-02d | Windowsをスリープし、復帰後のセッション状態を照合 | 切断時に手順を継続せず、復帰を別試行として観測 | 未実施 |

## Windows試験票

**Windows・iPhone環境比較 → WIN-01** を使用。ZIPは展開して `START.cmd` をダブルクリック。既定ブラウザが意図と違う場合、`portal/index.html` をChromeまたはEdgeで開きます。

| ID | 操作 | 合格の判断 | 実測 |
| --- | --- | --- | --- |
| WIN-01a | Chrome/Edgeでポータル起動→研究台帳検索→根拠分類→詳細 | 各操作で該当レコード、横幅、リンクを確認 | 未実施 |
| WIN-01b | 試験票の条件・観測を編集→再読込→JSONを保存 | 編集値と保存ファイルの内容が一致 | 未実施 |
| WIN-01c | Antigravity Appの版、設定、モデル、Plus枠、Remote Control表示を観測 | 版と画面表示の記録。項目非表示はそのまま記録 | 未実施 |
| WIN-01d | 合成作業フォルダーでGit状態、計画、差分、承認、保存、再開を確認 | HEAD、tree、観測、未完了条件から手順を再現 | 未実施 |
| WIN-01e | AI Studio Webで合成資料、プレビュー、保存経路を確認 | 結果と条件を記録。課金や鍵を求められたらHOLD | 未実施 |

既存試験基盤の確認先は [Loading Museum #105](https://github.com/tetsujisugimori-coder/Loading-museum/pull/105)、[Intelligence UI Museum #121](https://github.com/tetsujisugimori-coder/intelligence-ui-museum/pull/121)、[SiriAI-Lab #6](https://github.com/tetsujisugimori-coder/SiriAI-Lab/pull/6)。試験票ID・永続化回帰・Webと実機の区別を今回にも適用。既存PRの公開・導入状況や依存変更に関わらず利用できるよう試験票は本プロジェクト内で実装。iPhoneでローカルHTMLの利用が難しい場合、このMarkdownに同じIDで記録できます。
