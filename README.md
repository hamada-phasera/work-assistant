# work-assistant

> 業務支援アプリのワークスペース。React (Vite) のWebアプリと、ネイティブ Swift アプリ (IronSabereign) を含む。

[![Stack](https://img.shields.io/badge/React-Vite-646cff)](https://vitejs.dev/) [![Swift](https://img.shields.io/badge/Swift-SwiftUI-fa7343)](https://developer.apple.com/swift/) [![Status](https://img.shields.io/badge/status-WIP-yellow)](#)

---

## スクリーンショット

`works/` の業務効率化AIアシスタント（PDF/画像のデータ抽出・メール自動生成・スケジュール支援）。

| ダッシュボード | データ抽出 (PDF/画像 → AI整理) |
|:---:|:---:|
| ![ダッシュボード](docs/screenshots/01-home.png) | ![データ抽出](docs/screenshots/02-extract.png) |
| メール自動生成 | スケジュール |
| ![メール生成](docs/screenshots/03-email.png) | ![スケジュール](docs/screenshots/04-schedule.png) |

---

## 概要

業務支援をテーマにした開発ワークスペース。

- **`works/`** — React 19 + Vite + React Router のWebアプリ
- **`IronSabereign/`** — ネイティブ Swift アプリ（[IronSovereign](../IronSovereign) と関連する派生実装）

> ⚠️ 開発中（WIP）。`IronSovereign` と内容が重複する部分があります。整理時はどちらを正とするか確認してください。

---

## セットアップ（Web版）

```bash
cd works
pnpm install
pnpm dev       # 開発サーバー
pnpm build
```

---

*※ ポートフォリオ目的の公開リポジトリです。*
