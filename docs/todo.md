# ToDo（短サイクル更新可 — 現状反映）

## 0) セットアップ
- [ ] `.codex/Agents.md` 配置
- [ ] `.env.example` に N8N_WEBHOOK_URL を追記
- [ ] n8nワークフローをエクスポートし、`n8n_workflows/dpr_YYYYMMDD_HHmm.json` の形式で手動保存（例: `dpr_20250907_2219.json`）

## 1) フロント（優先）
- [x] ヒーロー（グラデ/サブタイトル/注意文配置）
- [x] ステップ用ガイドバンド（1 入力 / 2 要素・確定 / 3 評価 / 4 生成）
- [x] 要素カード（初期1 / 追加・削除 / 最大9 / 3カラム）
- [x] 要素名プレースホルダ（淡色「例：◯◯」）
- [x] 2値/3値のラジオUI（DBA風ボタン、選択で塗り潰し）
- [x] 「要素を確定」前は評価UIを無効化（視覚的にも半透明）
- [x] 「要素編集へ戻る」ボタンで編集↔評価を往来（評価選択は保持、編集中は評価UIを無効化）
- [x] 要素名称変更で当該要素の評価を初期化
- [x] 送信 → `/api/generate` → レポ表示（常時エリアを確保）
- [x] PNG保存(html2canvas)、PDF保存(jsPDF) + ヘッダON/OFF
- [x] TXT/Markdown ダウンロード追加
- [x] 匿名化トグル（伏字送信）
- [x] ファイル名規則 `DPR_<name>_YYYYMMDD_HHmm.ext`

## 2) API
- [x] `/api/generate` 実装（no-store / サーバ間POST / 55s Abort）
- [x] devログ最小（PII伏字）、prodはPIIログ禁止

## 3) n8n
- [ ] Webhook(in)→Function(検証)→LLM→Webhook(res)
- [ ] 実行保存(dev=all|error / stg=error / prod=none)、Prune設定
- [ ] プロンプト雛形をセット（観測→示唆→次に考える観点）

## 4) 受け入れテスト（PoC）
- [ ] 代表データで1往復（60秒以内）
- [ ] PNG/PDF/TXT/MD保存が動く
- [ ] 匿名化トグルの動作確認
- [ ] 「要素確定」前後のUI状態が正しく切り替わる

## 5) ドキュメント（節目でのみ）
- [x] requirements.md を現状に合わせて更新
- [x] tech_design.md を現状に合わせて更新
- [x] README のユーザー向け手順を現状に合わせて更新
