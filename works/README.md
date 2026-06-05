# 業務効率化AIアシスタント

デスクトップ・スマホ両対応の業務効率化WEBアプリです。PDF/画像からのデータ抽出、メール自動生成、スケジュール支援機能を提供します。

## 機能

- **データ抽出**: PDF/画像からテキストを抽出し、AIで構造化データに変換
- **メール自動生成**: 抽出データやテンプレートからメール下書きを自動生成
- **スケジュール支援**: AIによる会議候補時間の自動提案

## 技術スタック

- React 19 + TypeScript
- Vite
- React Router
- PDF.js (PDF処理)
- Tesseract.js (OCR)
- IndexedDB (データ保存)

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

プロジェクトルートに `.env` ファイルを作成し、AI APIの設定を追加してください：

```env
# OpenAI API または Anthropic Claude API のエンドポイントとキー
VITE_AI_API_BASE_URL=https://api.openai.com/v1
VITE_AI_API_KEY=your-api-key-here
```

**注意**: AI APIが設定されていない場合でも、アプリは動作しますが、フォールバック機能（簡易的な処理）が使用されます。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開いてください。

## ビルド

```bash
npm run build
```

ビルド結果は `dist/` ディレクトリに出力されます。

## プロジェクト構成

```
work-assistant/
├── src/
│   ├── components/      # UIコンポーネント
│   ├── pages/           # ページコンポーネント
│   ├── services/        # ビジネスロジック（PDF、OCR、AI、ストレージ）
│   ├── types/           # TypeScript型定義
│   └── router.tsx       # ルーティング設定
├── public/              # 静的ファイル
└── package.json
```

## 使用方法

1. **データ抽出**: `/extract` ページでPDFまたは画像ファイルをアップロード
2. **メール生成**: `/email` ページで抽出データを利用してメール下書きを生成
3. **スケジュール**: `/schedule` ページで会議候補時間を提案・登録

## ライセンス

MIT
