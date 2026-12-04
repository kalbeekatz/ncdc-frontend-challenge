# CLAUDE.md

## プロジェクト概要

NCDC フロントエンドエンジニア採用課題。既存の NestJS 製バックエンド API（Content 1リソースの CRUD）と連携する、ページ管理（サイドバー一覧＋タイトル・本文編集）のフロントエンドを新規に構築する。

- 課題要件の一次情報：`../../ncdcdev/recruit-frontend/doc/frontend-challenge.md`（必ず原文を確認する）
- 要件の骨子（原文の要約）：
  1. サイドバーに全ページを表示する
  2. サイドバーで新しいページを作成する（メニュー下の「＋」ボタン）
  3. 「－」ボタンでページを削除する
  4. メインエリアのページはタイトルと本文で構成され、それぞれ編集・保存できる
  - バリデーション：タイトル 1〜50 文字、本文（原文では「詳細」）10〜2000 文字
  - 有効だと思うテストコードを 1 つ以上
- 実装時間の目安は 8 時間。規模に見合わない設計・依存を避ける。
- 最終提出物は README（環境構築・技術選定理由・設計意図・追加仕様・テスト内容・docs への参照）。

## ドキュメント

| ファイル | 内容 |
|---|---|
| [docs/backend-spec.md](docs/backend-spec.md) | API 仕様、バックエンドの制約、フロント側の注意点 |
| [docs/design-spec.md](docs/design-spec.md) | 画面構成・色・寸法・ボタン状態・アイコン |
| [docs/tech-selection.md](docs/tech-selection.md) | 技術選定の前提（仮定）・判断基準・採用案（承認待ち） |

要件・API・デザインの詳細は上記に記載し、このファイルには重複して書かない。

## 参照先

| 対象 | パス | 備考 |
|---|---|---|
| バックエンド | `~/ghq/github.com/ncdcdev/recruit-frontend`（このリポジトリから `../../ncdcdev/recruit-frontend/`） | 参照専用 |
| API 実装 | `../../ncdcdev/recruit-frontend/src/` | |
| デザイン仕様 | `../../ncdcdev/recruit-frontend/Design/DesignSpec/index.html` | 寸法・色の数値は埋め込み JSON（`let data = {...}`）にある |
| 画面画像 | `../../ncdcdev/recruit-frontend/Design/画面/20220615/` | @2x（2880×2048） |
| アイコン素材 | `../../ncdcdev/recruit-frontend/Design/img/icon/` | 7 種類の SVG |

## 恒久的な開発ルール

### バックエンドの扱い

- バックエンドのソースコード・設定ファイル・Git 管理状態を変更しない（Git は読み取り操作のみ）。
- バックエンドの DB ファイル（`data/*.sqlite`）を直接変更しない。
- DB に影響する操作（書き込み系 API の呼び出し、マイグレーション、DB リセットなど）を行う前に、操作内容・影響・復元方法を説明し、ユーザーの許可を得る。
  - 初期状態への復元方法はバックエンド README に記載がある：`cp ./data/bk-dev.sqlite ./data/dev.sqlite`
- API 仕様に不明点があれば、推測せずバックエンドのソースコードを確認する。

### 情報の扱い

- 課題原文を一次情報とする。プロンプトや既存ドキュメントの要約と食い違う場合は原文を優先し、相違を報告する。
- 事実と推測を区別する。docs/ では確度区分（仕様記載／画像から推定／ユーザー提供の実機確認結果／ソースコード確認済み／未確認）と出典パスを付ける。
- 課題原文にない内容を必須要件として扱わない。追加仕様は「追加仕様」と明示し、README に記載する。

### 実装のルール

- 変更後は `npm run lint`、`npm run typecheck`、`npm test` を実行し、すべて通ることを確認する。
- スタイルは Panda CSS で書き、色・余白・サイズなどは `panda.config.ts` のトークンだけを使う（`strictTokens` で型エラーになる）。コンポーネントからは semantic token（`bg.*`、`text.*`、`border.*`）を参照する。
- `css()` には静的に解析できるリテラルだけを書く。実行時の値を渡さない（CSS が生成されずエラーにもならない）。切り替えは recipe の variant、`data-*` / ARIA 属性、CSS 変数で行う（docs/tech-selection.md §3-6）。
- `cx()` で同じ CSS プロパティを持つクラスを重ねない。`cx` はクラス名をつなげるだけで、後に書いた方が勝つとは限らない（CSS の並び順で決まる）。切り替えるプロパティは、切り替え先のスタイルのどちらか一方にだけ書く。
- Panda CSS は v2 の公式ドキュメントだけを参照する。v2 はプリセットを自動で含まない（`@pandacss/preset-base` のみ使用）。
- React Router は Data Mode だが、loader / action / `useFetcher` / `<Form>` は使わない。データの取得・更新は TanStack Query で行う。
- `panda.config.ts` を変更したら `npm run codegen` を実行する。

### 進め方

- 実装に着手する前、および大規模な変更・重要な設計変更の前に、方針を説明して確認を取る。
- 技術選定は docs/tech-selection.md で検討し、ユーザーの確定を待ってから導入する。
- Git commit はユーザーの指示があるときだけ行う。
- ドキュメントは日本語で書く。
