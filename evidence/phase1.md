# 第1次 CI・保全記録

## 起動条件

GitHub connectorで正本の公開性を確認。公開標準GitHub-hosted `ubuntu-24.04`、承認範囲の研究ブランチpushのみ、1ジョブ・10分上限、PRマージ・公開なし。API課金設定の変更、Artifact upload、Actions Cacheを使用しない。通常ランナー追加費用と保存ストレージ追加は対象外。参照した中央規約は v0.4.0 固定main `a70286b2ba68e811d460b14bd00f2a4a073160e9`。

## 観測台帳

- 署名なしの公開HTTPS入口確認。Gemini、AI Studio、Antigravity Web、Gemini Notebook、DriveはHTTP 200。ChromeではAI Studioの公開画面 > For buildersを選択し、選択表示と専用パネルを観測。ログイン後、生成・保存・API呼び出しは未実施。
- Windowsパッケージは `python3 scripts/package.py <HEAD> <未作成の出力ZIP>` で同じ原本から生成し、SHA-256・展開先MANIFESTを照合可能。
- 初回成果は通常の公開研究文書、合成試料、ポータルコード。対象の固定HEAD/tree、正式CI run、配布ZIPのダイジェストは提出PRの本文またはコメントの確定値を参照。
- 認証情報、所有者契約画面、私的原本を保全対象に含めない。Driveを原証拠保存先として認定する判断はHOLD。

## Work Cloud検査

- Node 24.22.3。台帳・内部リンク・合成対照8件。公開出典はHTTP 200を21件。Googleヘルプ6件はHTTP 429で、Web検索側で確認できた公式資料を併用。全リンクの直接疎通をPASSにはしない。
- ChromiumとWebKitの自動試験を各5件。初回Chromium一部はポータブルブラウザの単一プロセス起動で切断。起動フラグを外して各5件の再試験が通過。WebKitはWork Cloudが使用するヘッドレスWPE経路で実行。
- 保全判定は公開Gitの固定資料と合成成果物に限定。提供者の長期保持保証や外部保管の実効ACLは確認対象外。
