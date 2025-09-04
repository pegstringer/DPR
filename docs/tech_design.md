# 技術設計（DPR）— 補助メモ（非権威）

## 1. アーキ概要
Browser(SPA) → Vercel API(`/api/generate`) → n8n Webhook(Hostinger) → LLM → Webhook(resp) → Vercel → Browser
- 保存なし（インメモリ）。localStorage/sessionStorage 不使用。

## 2. API
- 受信: POST application/json（契約は Agents.md のI/Oに準拠）
- 返却: { "report": "string" }
- ヘッダ: `Cache-Control: no-store`
- タイムアウト: Hobby前提（≤60s）。LLM遅延時は要素数を減らす指示をUIで案内。

## 3. n8n（最小WF）
- Webhook(in) → Function(バリデ/整形) → LLM → Webhook(res)
- 実行保存: dev=all|error, stg=error(短期Prune), prod=none
- Diagnostics: off
- プロンプト：観測→示唆→次に考える観点（断定禁止）

## 4. フロント実装
- 要素カード（DBAの雰囲気踏襲）：要素名入力、2値(十分/不十分)・3値(良/変/悪)、削除、＋追加
- 保存: `html2canvas`でPNG、`jspdf`でA4縦1枚。PDFヘッダON/OFF選択
- 匿名化トグル：ON時は対象名を伏字送信（例：先頭1文字 + ***）

## 5. セキュリティ/ログ
- API/ブラウザ：no-store。入力を `console.log` しない（dev除く）
- 名前等PIIはログに出さない（devでも伏字）

## 6. 依存（想定）
- html2canvas / jspdf（フロント）
- fetch（API→n8n サーバ間POST）
