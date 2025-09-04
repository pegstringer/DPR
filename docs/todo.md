# ToDo（短サイクル更新可）

## 0) セットアップ
- [ ] `.codex/Agents.md` 配置
- [ ] `.env.example` に N8N_WEBHOOK_URL を追記
- [ ] `n8n_workflows/dpr_poc_webhook.json` をエクスポート配置（実運用はHostingerのn8n）

## 1) フロント（優先）
- [ ] 要素カード（1枚表示 + 追加/削除/バリデーション）
- [ ] 2値/3値のラジオUI、プレースホルダのランダム灰文字
- [ ] 送信 → `/api/generate` → レポ表示
- [ ] PNG保存(html2canvas)、PDF保存(jspdf) + ヘッダON/OFF
- [ ] 匿名化トグルの動作（伏字送信）

## 2) API
- [ ] `/api/generate` 実装（no-store / サーバ間POST / タイムアウト・リトライ）
- [ ] devログ最小（PII伏字）、prodはPIIログ禁止

## 3) n8n
- [ ] Webhook(in)→Function(検証)→LLM→Webhook(res)
- [ ] 実行保存(dev=all|error / stg=error / prod=none)、Prune設定
- [ ] プロンプト雛形をセット（観測→示唆→次に考える観点）

## 4) 受け入れテスト（PoC）
- [ ] 代表データで1往復（60秒以内）
- [ ] PNG/PDF保存が動く
- [ ] 匿名化トグルの動作確認

## 5) ドキュメント（節目でのみ）
- [ ] requirements.md をPoC完了で一度だけ更新
- [ ] tech_design.md をPoC完了で一度だけ更新
