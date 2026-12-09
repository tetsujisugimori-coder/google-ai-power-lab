# 第2次 CI・証拠保全

中央main `a70286b2ba68e811d460b14bd00f2a4a073160e9` の[v0.4.0](https://github.com/tetsujisugimori-coder/git-preservation-gate/blob/a70286b2ba68e811d460b14bd00f2a4a073160e9/docs/v0.4.0/policy.md)を参照。通常の研究文書・コード・合成対照はLevel 1相当で固定Git履歴を管理する。第1次の事実記録と正式CIを再利用するときは対象HEAD/tree、操作、主体、適用条件を明示する。別の第2次HEADに第1次CIを適用しない。Drive原証拠は中央[PR #43](https://github.com/tetsujisugimori-coder/git-preservation-gate/pull/43)でHOLD。今回のDrive研究は合成資料だけに限定した。

2026-12-10 JST、アカウントのActions予算・停止設定と当月の課金・保存使用量を閲覧確認。稼働時点で予算上限停止は有効。既存ワークフローは公開repo・標準Ubuntu・1ジョブ・10分、Artifact upload / Actions cacheなし。予算・決済・内部URL・画面原本はGitに掲載しない。設定は変更せず、追加保存使用量0の構成で実行。正式CIの原ログはGitHub Actionsの該当Run。公開ログと合成試料の再試験結果のみを審査に利用する。必要とする原物の正式保全は保存先と責任・権限・保持が確認済みの範囲で別途判定する。

固定版のCI Run ID、固定HEAD/tree、Windows ZIPのサイズ・SHA-256・再取得結果はDraft PRに記載する。第2次Windows確認版は `python3 scripts/package.py --phase2 <HEAD> <未作成ZIP>`。固定Git blobから生成し、ZIPのCRCと各ファイルのmanifestを照合する。旧版を再現する場合は旧HEAD・旧手順を使う。WindowsのSTART.cmd起動と実機iPhone検証は所有者試験票の対象。
