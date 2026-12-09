# 第2次 所有者向け実機試験票

状態は全行 **未実施**。2026-12-10 JST付のWork Cloud準備版。実行担当は所有者またはギャラリアへ接続済みのWork Local。記録画面は研究ポータルの「遠隔操作研究室」。第1次の [既存試験票](device-trials.md) の親IDを維持し、第2次で分けて測る条件を追加した。

## N｜Google AI Plusの実効契約

1. 所有者がWindowsまたはiPhoneで [Google One](https://one.google.com/) を開く。加入プランの管理とストレージの画面を読み、対象地域、プラン表示、当月の請求額、更新日、容量上限・空き容量を手元の試験票で比較する。契約変更の操作は不要。
2. [Gemini](https://gemini.google.com/) のモデル選択、利用枠の案内、画像・動画生成、Deep Research、[Gemini Notebook](https://notebooklm.google.com/) のソース・生成メニュー、Docs/Sheets/Slides内のGeminiとアプリ側の接続設定を確認する。表示の確認と、無害な知識・合成資料での動作確認は別々に記録する。利用枠の使い切りは行わない。
3. [Antigravity](https://antigravity.google.com/) はアプリでモデル・利用枠・Remote Controlを、WebでRemote Agentsの表示有無を確認する。[AI Studio](https://aistudio.google.com/) はBuild画面と利用枠案内、Developer APIは既存プロジェクトの無料枠表示まで。キーの発行、決済追加、試用の開始、アップグレード、追加クレジット購入を要求された場合は、その項目をHOLDにして止める。
4. 料金、容量、機能の各行に `項目 / 公式値・条件 / 画面表示の有無 / 合成試行の有無 / 差と観測日時 / 状態` を記録。未表示の上限は「不明」。実際の請求額・更新日・空き容量は所有者が手元で照合し、共有は「一致／差あり／未確認」と非識別の説明にとどめる。アカウント情報、決済画面、キー、URL内のセッションIDは共有しない。

[日本向けGoogle Oneプラン](https://one.google.com/about/plans?hl=ja-JP) · [Antigravityの料金と利用条件](https://antigravity.google/docs/plans/) · [Remote Agentsの提供条件](https://antigravity.google/docs/remote-agents/)

## O｜WindowsのWIN-01cを先に行う

1. ギャラリアに `%TEMP%\GoogleAIPowerLab-Antigravity-Test` を作り、配布版の [remote-probe.ps1](remote-probe.ps1) と合成メモだけを置く。Antigravityにはこのフォルダーを新規研究プロジェクトとして開く。既存プロジェクトのウィンドウをすべて閉じてから接続する。通常作業を止められないときは観察だけに切り替える。
2. アプリとOSの版、使用面（App・IDE・CLI）、設定、エージェント一覧、エディター・ターミナル・ブラウザー入口、モデル選択、利用枠・更新見込み、既存設定で表示されるGitHub連携、権限プリセット、作業履歴、並列エージェントの表示、再開入口を記録する。権限拡張やGitHub連携の追加を求められる項目は表示観察で止める。ログイン先のアカウント名や既存repo名は試験票に転記しない。
3. **WIN-01c**。Appで `Ctrl+,` → `Application` → `Enable Remote Control` の表示、初期状態、利用可否を記録。Pへ進むときに有効化する。別名が必要なら研究用の識別名を使う。元の設定値を控え、試験後に戻す。権限は合成ファイル書き込みをその都度確認できる設定を利用する。CLIで行う場合はAppの結果と別の行にし、常駐モードや自動起動は試験範囲外とする。
4. **WIN-01d**。合成フォルダーだけを対象に、計画、変更差分、承認、出力、履歴からの再開を各1回記録。基準試行では試験用メモだけを変更し、GitHubへのpushは不要。並列管理を確認する場合も、別名の合成メモを使い共有ファイルへの同時書き込みを避ける。
5. **WIN-01a/b/e** と **IP-01a〜c** は既存票で行う。ポータルをPC・携帯で開けたこと、端末でJSONが使えたこと、各Googleサービスでの実測は別々に記録する。

[Remote Control公式ガイド](https://antigravity.google/docs/remote-control/) · [Antigravity権限の設定](https://antigravity.google/docs/permissions/)

## P｜iPhone Remote ControlとPC側進捗

1. PCを起動・接続したまま、iPhoneのSafariで [Antigravity](https://antigravity.google.com/) に同じGoogleアカウントで入る。インスタンス切替からPCを選び、研究フォルダーだけの新しい会話を開く。PCとiPhoneの時刻とタイムゾーンを確認する。
2. 試行ごとに新しいRun IDを決める。例 `IP02B-01`。最初はPCで以下を1回実行して保存を確認する。その後、iPhoneで同じ研究会話に「指定済みのRun IDで、研究フォルダーのremote-probe.ps1をフォアグラウンドで一度だけ実行し、終了後に最終連番だけ報告。ファイルの変更、追加コマンド、再試行は不要」と指示する。PC基準試行と携帯試行のIDは変える。事前確認したコマンドだけを承認する。

```powershell
powershell.exe -NoProfile -File .\remote-probe.ps1 -RunId IP02A-CONTROL
```

既定では約60秒間、2秒ごとに `%TEMP%\GoogleAIPowerLab-RemoteProbe\probe-<Run ID>.ndjson` にUTCと連番を追記する。最終行は sequence 31、event complete。スリープなど条件切替に余裕が必要なら `-Steps 45 -IntervalSeconds 3`（約135秒）を両方の比較試行に指定する。スクリプトはネットワークや資格情報を使用せず、IDの再利用は既存ログを上書きせず拒否する。ポリシーで起動を拒否されたらHOLDとして記録する。

3. PC上で `start` に続き少なくとも3個の `step` を確認。試験操作の発生時刻、復旧操作の時刻、再接続時刻を記録する。通常は10〜20秒だけ対象条件を変更する。PCスリープ試行ではiPhoneの回線とSafariの状態を固定し、PCに安全に復帰できる人がいるときだけ実施する。PCの回線切断も同様に、PCを起こしたまま1条件だけ試す。操作せずに取り消せない通常作業への影響を見込む場合はその行を未実施にする。
4. 復帰後は同じ会話を開く。承認が保留中なら状態を確認してから一度だけ処理する。実行済みか判別できない場合は結果の再読込とPCログを先に確認し、再送はしない。試行後、PCでログと時刻を照合し、試験票をJSON保存。通知や表示はPCログの代用にしない。試験で追加した接続設定や通知登録は、元の状態に戻す。

試行後にPCのPowerShellで `IP02A-CONTROL` を実際のRun IDに置き換えて実行すると、ログを時刻順の一覧で確認できる。

```powershell
Get-Content (Join-Path $env:TEMP 'GoogleAIPowerLab-RemoteProbe\probe-IP02A-CONTROL.ndjson') |
    ForEach-Object { $_ | ConvertFrom-Json } |
    Format-Table sequence, event, utc, elapsed_ms
```

| ID | 独立させる条件 | 記録する観測点 |
| --- | --- | --- |
| IP-02a | 同一Wi-FiでiPhoneから接続 | ホスト・同じ会話・実行承認・開始・完了。安定回線で基準値を取る |
| IP-02b-1 | iPhoneだけWi-Fiから携帯回線へ | 再接続の時刻、ログ継続、試行中の表示 |
| IP-02b-2 | iPhoneだけ携帯回線からWi-Fiへ | 逆方向の切替と同じ会話の復帰 |
| IP-02b-3 | iPhoneだけ完全オフラインにして戻す | 携帯回線とWi-Fiが両方無効になったか、PC接続を維持できたか、PCログの連番 |
| IP-02b-4 | Safariの別タブを表示して元に戻す | 表示の一時停止・再描画・ログとの対応 |
| IP-02b-5 | Safariを終了し再起動する | 再開入口、会話・承認状態、重複なし |
| IP-02b-6 | iPhoneを画面ロックし解除する | PC観測、解除後の表示と通知 |
| IP-02c-1 | 同じ会話で許可待ちを発生させる | 承認前にログがないことを照合。許可の後に1試行。別IDで拒否を試しログを確認 |
| IP-02c-2 | ホーム画面への追加と通知許可を独立に観測 | 承認要求と完了通知を別々に確認。表示面、時刻、タップ後の挙動 |
| IP-02c-3 | 結果をiPhoneで開きPCで確認 | 完了表示、取得経路、最終連番。ファイルを取得できない場合はその状態を記録 |
| IP-02d | PCをスリープしてから復帰させる | iPhoneの回線を固定。PC側の実スリープの開始・復帰、ログの空白、会話への復帰 |
| IP-02e | PC画面をロックし復帰する | ロックのみ。スリープの有無、ログの連番・時刻、会話状態 |
| IP-02f | PC回線を切断し復旧する | PCを起こしたまま、iPhone回線は固定。コマンド継続、会話と承認の再同期 |
| IP-02g | 合成会話の中断・再開を明示操作する | 中断操作、ログ停止点、同じ会話か、新規Run IDが必要か、重複・再送の有無 |

### 記録と判断

- 試験票の条件欄に `試験ID / Run ID / 日時とTZ / 実行主体・環境・使用ツール / Win版・App版 / iPhone機種・iOS・表示面 / 回線・電源・承認設定 / interval / 予定連番`。観測欄に `切断前・中・復帰後の時刻と連番 / セッション・承認 / 通知 / 結果取得 / 再開 / 重複 / 証拠参照`。
- `start` と `complete` の有無、同じID内の連番の空白・重複、時刻間隔、会話側のツール実行回数を読み合わせる。スリープの時間帯はWindows側の電源状態と突き合わせる。長い時刻差だけで停止原因を確定せず、ログ上の進捗停止とエージェント推論の状態も区別する。
- 判定対象は各試験の観測と事前の期待条件。観測がそろえばPASS、部分的に欠ければPARTIAL、期待と異なればFAIL、機能や安全な時間帯が確保できなければHOLD、未着手なら未実施。操作は成立したが機能が意図どおり動かなければFAILとして残す。公式の「ホストが起動しネット接続を維持」の前提は実測と別欄に保持する。
- 機密のないログは手元で確認し、公開用は集計と合成IDに限る。ログやスクリーンショットの正式保全は中央規約の対象操作・所在・権限・取得確認の承認条件に従う。

第2次準備時点の作業ログ。Work Cloud、研究準備担当。SHA-256を照合した公式PowerShell 7.6.0のLinux版で、開始から完了までのUTC・連番、同一IDの並行起動の拒否、パス区切りを含むIDの拒否、上限外の試行回数の拒否、出力フォルダーがリンクの場合の書き込み拒否の5件を確認。ギャラリアのWindows PowerShellとSafari実機は試験待ち。
