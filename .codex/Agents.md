# Agents.md - DPR（Digital Performance Review）

## 0. 原則（Source of Truth）
1) 現在のコードと設定（/app, /api, .env.example 等）
2) 稼働中の n8n ワークフローのエクスポート（/n8n_workflows/*.json）
3) docs/*.md（requirements, tech_design, todo）※補助メモ（非権威）

> まず 1)→2) を読み取り、現状に基づいて提案する。docs は補助として参照。  
> 差異があれば「差異サマリ」を提示し、ユーザーの合意後に反映する。

## 1. 初動（Reality Scan）
- リポジトリ全体を走査し、以下を抽出してチャットに要約（日本語）する：
  - /app, /api のファイル構成と主要関数、外部呼び出し先（例: /api/generate）
  - .env.example のキー（N8N_WEBHOOK_URL 等）
  - /n8n_workflows/*.json の Webhook パス・期待ペイロード・返却形
  - 依存予定ライブラリ（html2canvas, jspdf など）の有無
- 必要時のみ、ローカル実行の手順案（例: vercel dev）を提示。自動実行はしない。
- 差異があれば「A: コード優先で修正 / B: docs を更新 / C: 保留」の三択を提案し、ユーザーの承認を得る。

## 2. 作業モードと確認プロトコル
- チャットモード（既定）：疑問点を一問ずつ確認 → 小さな差分提案 → 合意 → 反映。
- エージェントモード：ユーザーが明示的に許可した ToDo のみ実行。小さな変更単位で行い、必ず差分を提示して確認を取る。
- 重要ルール：勝手に大量変更しない／削除しない。環境変数値は表示しない。
- 言語ルール：思考プロセス・提案・差分サマリはすべて日本語で表記。

## 3. このプロジェクトの要点（抜粋）
- 目的：2/3評価で相手の現状を5–10分で可視化。AIレポは「観測→示唆→次に考える観点」。
- 保存：DB/認証なし。ユーザー端末にテキスト/PNG/PDF 保存。サーバ保管しない。
- 基盤：フロント=単一ページ（Vercel）、バック=Vercel API → n8n(Hostinger) Webhook。
- キャッシュ：API レスポンスに Cache-Control: no-store を付与。
- ログ方針：dev>stg>prod の順で段階的に削減（prod は PII ログ禁止、n8n 実行保存=none）。

## 4. I/O 契約（暫定。コードが優先）
送信（フロント→API→n8n）例：

    {
      "targetName": "string",
      "workSummary": "string",
      "items": [
        { "label": "string", "two": "十分|不十分", "three": "良くなっている|変わらない|悪くなっている" }
      ],
      "options": { "anonymize": false, "pdfHeader": "show|hide" }
    }

受信（n8n→API→フロント）例：

    { "report": "string" }

## 5. n8n プロンプト（骨子）
- 入力 JSON を要約し、下記で出力（日本語）：
  1) 観測：要素ごとに 2/3 の事実を列挙（感情/断定禁止）  
  2) 示唆：全体の関係性・傾向（仮説語を最小限に）  
  3) 次に考える観点：1–3 点の“切り口”（行動指示にしない）

## 6. docs 更新の扱い（頻度を抑える）
- requirements.md / tech_design.md：節目でのみ更新（PoC 完了、仕様変更の合意時）。それ以外はメモ追記に留める。
- todo.md：短サイクルで更新可。進捗と優先度管理に使う。

## 7. 完了定義（PoC）
- 入力 → API → n8n → AI レポ → テキスト/PNG/PDF 保存まで、無エラーで一往復。
