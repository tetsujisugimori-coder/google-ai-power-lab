"use strict";

globalThis.Phase2 = {
  updated: "2026-12-10 JST",
  rooms: [
    { id: "catalog", title: "サービス図鑑", goal: "公開仕様から、対話・開発・資料分析に使う入口を選ぶ。", sections: ["services", "gemini", "antigravity", "studio", "notebook"], cases: ["CAT-01"], issues: [2] },
    { id: "compare", title: "AI比較実験室", goal: "同じ入力と評価基準で、対話と開発の使い勝手を比較する。", sections: ["compare"], cases: ["QA-01", "DEV-FRESH", "DEV-RESUME", "API-01"], issues: [2, 4] },
    { id: "remote", title: "遠隔操作研究室", goal: "iPhoneの表示とWindowsの時刻付き進捗を照合する。", sections: ["antigravity", "devices"], cases: ["WIN-01a", "WIN-01b", "WIN-01c", "WIN-01d", "WIN-01e", "IP-01a", "IP-01b", "IP-01c", "IP-02a", "IP-02b-1", "IP-02b-2", "IP-02b-3", "IP-02b-4", "IP-02b-5", "IP-02b-6", "IP-02c-1", "IP-02c-2", "IP-02c-3", "IP-02d", "IP-02e", "IP-02f", "IP-02g"], issues: [1, 5] },
    { id: "build", title: "アプリ制作工房", goal: "Markdownメモを生成、修正、持ち出し、別環境で起動する。", sections: ["studio"], cases: ["STUDIO-01", "MEMO-01"], issues: [3, 4] },
    { id: "handoff", title: "AI引継ぎ研究室", goal: "会話履歴に依存せず、固定版と試験記録から作業を再開する。", sections: ["handoffs"], cases: ["HO-01", "HO-02"], issues: [6] },
    { id: "quota", title: "料金・利用枠台帳", goal: "公開条件と契約画面で確認した実効枠を照合する。", sections: ["plans"], cases: ["PLUS-01", "API-QUOTA"], issues: [2, 3] },
    { id: "connected", title: "Google連携研究室", goal: "合成資料を使い、出典、取得、Google Workspaceでの再編集を確かめる。", sections: ["notebook", "drive", "workspace"], cases: ["NOTE-01", "WS-01", "DRIVE-01"], issues: [7] },
    { id: "evidence", title: "研究成果・証拠管理室", goal: "試験対象、取得経路、照合結果と保全状態を記録する。", sections: ["results"], cases: ["EVID-01", "EVID-02"], issues: [5, 7] }
  ],
  findings: {
    catalog: ["公式仕様", "Remote Controlはホスト側で実行。Remote AgentsはGoogle側に実行環境を持ち、公式案内ではPlusの対象外。"],
    compare: ["合成対照", "GeminiとOpenAIの応答形式を模した同一課題で構造化結果・ストリーミングを照合済み。製品間の性能比較は未実施。"],
    remote: ["未確認", "最初はWIN-01c。iPhone通信断、PCスリープ、PC回線断の試験を分け、ホストのUTC・連番ログを照合します。"],
    build: ["実測", "Markdownメモ管理のWork Cloud試作をChromium・WebKitで確認。Studio制作導線ではGoogleログイン画面に到達。生成はHOLD。"],
    handoff: ["研究記録", "別のWork Cloud担当が、会話履歴なしに固定版と次のWindows試験を再現。異なる製品間の試行は未実施。"],
    quota: ["公式仕様", "日本のGoogle OneでPlusは400 GBまたは契約別に2 TB。請求額・更新日・実効のモデル枠は契約画面で確認します。"],
    connected: ["実測", "Driveの同一連携経路で合成ZIPを全バイト照合。Docs 2件、SheetsとSlides各1件を内容照合。Gemini Notebookの出典検証と正式原証拠保全はHOLD。"],
    evidence: ["研究記録", "第1次ZIPの別担当再取得は一致。第2次の原証拠は適用する保全規約と承認を照合。"],
  },
  statuses: { NOT_TESTED: "未実施", HOLD: "HOLD", PASS: "PASS", PARTIAL: "PARTIAL", FAIL: "FAIL" },
  kinds: { official: "公式仕様", measured: "製品・環境の実測", synthetic: "合成対照", hypothesis: "仮説", pending: "未確認", legacy: "旧版・分類未確認" },
  issueRoot: "https://github.com/tetsujisugimori-coder/google-ai-power-lab/issues/",
  recordRoot: "https://github.com/tetsujisugimori-coder/google-ai-power-lab/pull/8"
};
