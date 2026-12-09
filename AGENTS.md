# Google AI Power Labの共通指示

- 対象Issue、`git status`、リモートの最新main、枝の担当、[引継ぎ規約](docs/handoff.md)と[保全方針](docs/preservation.md)を先に確認する。mainへの直接変更を禁止。作業IDごとに担当ブランチを割り当て、成果はDraft PRで提出する。
- 公式仕様、所有者申告、実機測定、合成対照を記録上区別する。調査にはURLと調査日を付し、実測には機器・版・契約・入力・期待値・観測・証拠を付す。未確認をPASSにしない。
- 合成試料を優先。鍵、認証情報、個人情報、非公開資料、内部保存先をGitHubへ載せない。契約変更、API鍵発行、有料実行、本番公開、マージは個別承認を要する。
- ポータルのデータは `portal/assets/registry.js`。参照の更新後は台帳検査とブラウザ試験を実施。テスト直接実行と正式CIを区別する。
- 教材化の候補を記録する。教材の制作先はGemini-toranomakiまたはprogramming-learning-lab。
