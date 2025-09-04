# DPR（Digital Performance Review）

## 目的
2/3評価（十分/不十分・良/変/悪）で相手の現状を5–10分で可視化し、AIレポート（観測→示唆→次に考える観点）を出す。サーバ保管はしない。保存はユーザー端末のテキスト/PNG/PDF。

## 構成
- フロント：単一ページ（/app）
- API：Vercel Functions（/api/generate）→ n8n Webhook（Hostinger）に中継
- n8n：Webhook → LLM → Webhook（レスポンス）

## 使い方（ローカル）
1. `.env.example` を参考に `.env` を作成し、`N8N_WEBHOOK_URL` を設定
2. `vercel dev` で起動（または好きなローカルHTTPサーバ）
3. ブラウザでフォーム入力→送信→レポ表示→保存（PNG/PDF/コピー）
   - 保存は端末のみ／localStorage等は不使用

## 注意
- 開発（dev）では最小限のログ可（PIIは伏字）、本番（prod）はPIIログ禁止
- APIレスポンスは `Cache-Control: no-store`
- `n8n_workflows/dpr_poc_webhook.json` は**実運用のエクスポートJSONに置き換え**てください（リポジトリでは“権威”として管理）
