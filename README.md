# DPR（Digital Performance Review）

業務パフォーマンスを **5〜10分で可視化** し、AIが構造化されたレポートを生成するWebアプリケーション。
評価データはサーバに一切保存せず、すべてユーザーの端末にローカル保存されるプライバシーファーストな設計。

## 特徴

- **シンプルな2/3評価**: 現状（十分/不十分）と傾向（改善↑/維持→/悪化↓）の2軸で素早く評価
- **AIレポート生成**: 評価データをもとに観測・示唆・次に考える観点を自動生成
- **多形式エクスポート**: PDF（日本語フォント埋め込み）/ TXT / Markdown / PNG / クリップボードコピー
- **プライバシー配慮**: サーバ保存なし、localStorage不使用、匿名化オプション搭載
- **レスポンシブ対応**: スマホ1カラム / タブレット2カラム / PC3カラム

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| フロントエンド | HTML / CSS / Vanilla JavaScript（フレームワークなし） |
| PDF生成 | jsPDF + NotoSansJP フォント埋め込み |
| 画像キャプチャ | html2canvas |
| API | Vercel Serverless Functions（Node.js） |
| ワークフロー | n8n（自ホスト / Hostinger） |
| AI | OpenAI API（n8n LangChain Agent経由、temperature 0.2） |
| ホスティング | Vercel |

## アーキテクチャ

```
ブラウザ（SPA）
  ↓ POST /api/generate
Vercel Serverless Function（リレー + レスポンス正規化）
  ↓ Webhook
n8n（Hostinger 自ホスト）
  ├─ JSON バリデーション + 統計集計
  ├─ LLM Agent（構造化レポート生成）
  └─ レスポンス整形
  ↓
ブラウザ（レポート表示 → ローカル保存）
```

**設計上のポイント**:
- フロントと AI 処理を疎結合にし、API は n8n への軽量リレーに徹する
- n8n 側で入力検証・統計計算・プロンプト構築・出力整形を完結させ、フロント側のロジックを最小化
- レスポンス形式の多形対応（JSON / テキスト / 配列）で n8n の出力変更に耐性を持たせる

## プロジェクト構成

```
DPR/
├── app/
│   ├── index.html          # SPA のエントリポイント（4ステップ ガイドバンド UI）
│   ├── main.js             # UI制御・状態管理・保存処理
│   ├── styles.css           # レスポンシブ対応スタイル
│   └── fonts/               # 日本語PDF用フォント（NotoSansJP）
├── api/
│   └── generate.js          # Vercel Function（n8n Webhook リレー）
├── n8n_workflows/           # n8n ワークフロー定義（バージョン管理）
├── docs/                    # 技術設計書・要件定義
├── vercel.json              # Vercel デプロイ設定
└── .env.example             # 環境変数テンプレート
```

## 工夫した点

### 段階的 UI 状態管理
4ステップのガイドバンドで操作フェーズを管理。「要素を確定」で編集をロック→評価UIを有効化、「編集に戻る」で評価値を保持したまま要素を再編集可能にするなど、フレームワークなしで状態遷移を制御。

### 日本語PDF生成
jsPDF に NotoSansJP フォントをランタイムで fetch → Base64変換 → 埋め込み。テキスト選択可能なPDFを出力（画像化ではない）。フォント未配置時は警告付きでフォールバック。

### PII（個人情報）保護
- 匿名化トグルで対象者名を自動伏字化（API送信・ファイル名の両方に反映）
- `Cache-Control: no-store` でキャッシュ抑制
- 本番環境ではPIIログを完全禁止

## セットアップ

```bash
# 1. 環境変数を設定
cp .env.example .env
# N8N_WEBHOOK_URL を設定

# 2. 日本語PDF用フォントを配置
# app/fonts/ に NotoSansJP-Regular.ttf と NotoSansJP-Bold.ttf を配置

# 3. ローカル起動
vercel dev
```

ブラウザでアクセス → フォーム入力 → 評価 → AIレポート生成 → 保存（PDF/TXT/MD/PNG/コピー）

## 注意事項

- 開発環境では最小限のログ可（PIIは伏字）、本番環境ではPIIログ禁止
- APIレスポンスは `Cache-Control: no-store`
- n8n ワークフローの保存規則: `n8n_workflows/dpr_YYYYMMDD_HHmm.json` 形式で手動保存
