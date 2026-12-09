# 研究ポータル

WindowsではZIPの `START.cmd` を実行します。別のブラウザを使う場合は `portal/index.html` を直接開きます。試験票の下書きは開いたブラウザに保存されるため、移動・PC変更の前はJSONを保存してください。ブラウザで保存が制限される場合もJSONで退避できます。iPhone実機から利用するときは、同一PCから配信した静的HTTPでの閲覧または [Markdown試験票](../research/device-trials.md) を利用できます。Windows確認版は全画面をローカルで表示し、出典を開く時だけ外部にアクセスします。

台帳は `assets/registry.js` に格納。研究記録には固有ID、所属研究室、分類、状態、要約、観測詳細、出典IDを記入し、試験票のある記録は `ticket: true` とします。`assets/app.js` は表示と入力の保存だけを担います。閲覧先の例は `index.html#devices/IP-02`。

開発時にHTTPで試すには `python3 -m http.server 4173 --bind 127.0.0.1 --directory portal`。開く先は `http://127.0.0.1:4173/`。
