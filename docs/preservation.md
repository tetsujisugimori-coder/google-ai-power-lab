# 証拠保全・正式CI

中央の [v0.4.0採用記録](https://github.com/tetsujisugimori-coder/git-preservation-gate/blob/a70286b2ba68e811d460b14bd00f2a4a073160e9/docs/v0.4.0/adoption-record.md) と [本文](https://github.com/tetsujisugimori-coder/git-preservation-gate/blob/a70286b2ba68e811d460b14bd00f2a4a073160e9/docs/v0.4.0/policy.md) を参照。中央での正式適用と各repoの段階適用は区別します。本Draftの通常研究文書・合成ポータルはLevel 1相当で固定Git履歴、検査、読戻しを評価し、運用移行は行いません。

- 固定版はPRのHEAD、tree、ベース、取得元・取得日時、使用コマンド、結果を記録。Windows確認ZIPは再現可能な配布物としてmanifestの手順で照合。
- 原物の案件では、対象・操作・保存先・権限・期限を中央の実効台帳と所在票で照合。Level 2相当の重要原物は個別承認、保存先からの直接取得、サイズ・SHA-256、重要原物の全バイト、ZIP構造等を確認。
- 確認不能の必須条件はUNKNOWN、未実施はNOT_TESTED、実行不能はBLOCKED。不一致はFAILを残します。
- 正式CIの範囲は公開repo、標準GitHub-hosted runner、1ジョブ、10分上限、Artifact/Actions cache/有料APIなし。公開標準runnerの分単位予算は中央判断・GitHub公式上の対象外、保存ストレージ追加も構成上0。設定を変更する場合は起動前に条件を再照合。
- 合成資料の読戻しと原証拠の保全を区別します。Driveの新認定・原物転送・ACL変更は本工程の対象外。個人情報や秘密・非公開原物をGitHubか公開ポータルへ置かない。

[GitHub Actionsの料金とストレージ](https://docs.github.com/en/actions/concepts/billing-and-usage) · [中央保存先共通台帳](https://github.com/tetsujisugimori-coder/git-preservation-gate/blob/a70286b2ba68e811d460b14bd00f2a4a073160e9/docs/v0.4.0/registry.md)
