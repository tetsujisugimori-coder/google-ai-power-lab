# Gemini Developer API・OpenAI Platform共通対照

工程Sの対象は第1次の共通課題B02です。青葉資料室の合成資料A・Bから訂正適用月の便数・月額などを抽出し、共通JSONの期待値7項目を照合します。両社で同じ入力文と採点条件を使います。入力Markdownを読み取って同じUTF-8テキストに組み込みます。

## 合成対照の実行

リポジトリ直下で Node.js 24 を使います。外部依存のインストールやAPIキーは不要です。

```sh
node benchmarks/api/compare.mjs
node benchmarks/api/compare.mjs --stream
node benchmarks/api/compare.mjs --scenario retry-429
node benchmarks/api/compare.mjs --scenario local-tool
node --test tests/api.test.mjs
```

標準出力のJSONに入力サイズ・ハッシュ、応答の種類、HTTP状態、試行日時、初回テキスト到着時間（ストリーム時）、完了までの時間、使用量の観測欄を出します。合成応答は `SYNTHETIC_CONTROL` で、時間はローカル処理の値です。合成使用量は固定データです。両社の出力トークン欄は、思考トークンの計上範囲を含め、同じ定義であると仮定せず元のフィールド名も記録します。結果がFAILの場合は終了コード1になります。

| 対照 | 期待する観測 |
| --- | --- |
| `basic` | 7項目が一致。通常応答・ストリーム各2社形式 |
| `retry-429` | 合成応答の429・`Retry-After: 0`を一度再試行して200 |
| `http-503` | 503を記録し再実行せずFAIL |
| `invalid-output` | 形式が正しくても内容が異なればFAIL |
| `truncated-stream`（`--stream`付き） | 完了イベントを欠くストリームはFAIL |
| `local-tool` / `tool-denied` | 合成CSVの料金集計は3,000円、許可一覧外の入力は拒否 |

`local-tool` で実行するのはリポジトリ内の固定CSVと集計関数です。サービスによるツール選択、ネイティブの関数呼び出しと続きの会話、ファイルアップロード・ファイルID、画像入力、実際のレート制限、請求とモデル別精度は未測定です。

## 実API試験の再開条件

実APIは **HOLD**。2026-12-10 JST時点でキーの発行・参照、有償呼び出し、実リクエストは0件です。再開時は所有者の承認、契約・料金・データ取扱条件、対象モデルでの構造化出力対応を確認します。既存の秘密管理経路から環境変数 `GEMINI_API_KEY` または `OPENAI_API_KEY` を供給します。値はコマンド行、試験票、ログ、ZIP、GitHubに含めません。

実APIの経路は `--live`、`--provider`、`--model` と `--allow-billable-request` のすべてが必要です。フラグは起動時の確認であり、所有者の承認手続は別途必要です。1試行は1社へ1件、最大45秒で、自動再送は行いません。ネットワーク送信は固定されたGeminiまたはOpenAIの公式エンドポイントへの合成入力のみです。OpenAI Responsesでは `store: false` を指定します。サービス側の扱いは両社の条件を確認します。

## 仕様の参照先

公式資料の照合日は2026-12-10 JSTです。

- Geminiの `generateContent`、`streamGenerateContent`、構造化出力、利用量。 [Generate Content](https://ai.google.dev/api/generate-content) · [Structured output](https://ai.google.dev/gemini-api/docs/structured-output) · [料金](https://ai.google.dev/gemini-api/docs/pricing) · [利用制限](https://ai.google.dev/gemini-api/docs/rate-limits) · [追加利用規約](https://ai.google.dev/gemini-api/terms)
- OpenAI Responsesの `text.format`、ストリームイベント、利用量。 [Responses](https://developers.openai.com/api/reference/resources/responses/methods/create) · [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) · [料金](https://developers.openai.com/api/docs/pricing) · [利用制限](https://developers.openai.com/api/docs/guides/rate-limits) · [データ取扱い](https://developers.openai.com/api/docs/guides/your-data)
