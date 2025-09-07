# 技術設計（DPR）— 現状反映メモ

## 1. アーキ概要
Browser(SPA) → Vercel API(`/api/generate`) → n8n Webhook(Hostinger) → LLM → Webhook(resp) → Vercel → Browser
- 保存なし（インメモリ）。localStorage/sessionStorage 不使用。
- UIは `app/index.html / styles.css / main.js` のシンプル構成。外部は `html2canvas` と `jsPDF`。

## 2. API
- 受信: POST application/json（契約は Agents.md のI/Oに準拠）
- 返却: `{ "report": "string" }`
- ヘッダ: `Cache-Control: no-store`
- タイムアウト: Hobby前提（≤60s）。実装は AbortController で 55s で中断。
- ログ: `DEBUG=1` 時のみ最小限ログ（対象名は伏字）。

## 3. n8n（最小WF）
- Webhook(in) → Function(バリデ/整形) → LLM → Webhook(res)
- 実行保存: dev=all|error, stg=error(短期Prune), prod=none
- Diagnostics: off
- プロンプト：観測→示唆→次に考える観点（断定禁止）

## 4. フロント実装
- ヒーロー: 明るめ青グラデ、サブタイトル有。
- ガイドバンド: Step1（入力）/Step2（要素入力・確定）/Step3（評価）/Step4（生成）。丸数字で誘導。
- 要素カード（3カラム、最大9）
  - 要素名入力（プレースホルダは淡色「例：期日管理」等）
  - 現状評価=2値（十分/不十分）、傾向評価=3値（改善↑/維持→/悪化↓）
  - 追加/削除（評価フェーズでは編集不可だが「要素編集へ戻る」で再編集可）
  - 「要素を確定」までは評価ボタンを無効化（視覚的にも半透明）
  - 「要素編集へ戻る」ボタンは「要素を確定」の右に配置。戻ると評価UIは無効化されるが選択は保持。
  - 名称変更時はその要素の評価を即時初期化（誤評価の持ち越し防止）
- レポートカード
  - 上部左に「AIレポート生成」ボタン＋注意文
  - 本文は常時エリアを確保（生成前は空）
  - ダウンロード: フォーマット選択（PDF/TXT/Markdown）＋テキストコピー、入力画面PNG保存
- 保存ツール: `html2canvas` でフォームPNG、`jsPDF` でレポートPDF（A4, 自動改行）
- PDF日本語フォント: `app/fonts/NotoSansJP-*.ttf` をランタイムで読み込み、`addFileToVFS`→`addFont` で埋め込み（Regular/Bold）。テキストは選択可能のまま出力。
- 匿名化トグル：ON時は対象名を伏字（先頭1文字+***）で送出・ファイル名にも反映

## 5. セキュリティ/ログ
- API/ブラウザ：`Cache-Control: no-store`。入力を `console.log` しない（dev除く）
- PIIはログに出さない（devでも伏字）。

## 6. 依存（現状）
- html2canvas / jsPDF（フロント）
- fetch（API→n8n サーバ間POST）

## 7. I/O 例
リクエスト（/api/generate）
```
{
  "targetName": "A***",             // 匿名化ON時は伏字
  "workSummary": "プロジェクトAの進行",
  "items": [
    { "label": "期日管理", "two": "十分", "three": "改善↑" }
  ],
  "options": { "anonymize": true, "pdfHeader": "show" }
}
```

レスポンス
```
{ "report": "...テキスト本文..." }
```

## 8. 保存ファイル命名
`DPR_<対象者名または伏字>_YYYYMMDD_HHmm.<ext>`
- 例: `DPR_A***_20250905_1530.pdf` / `.txt` / `.md` / `_input.png`
