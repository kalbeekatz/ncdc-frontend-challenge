# 技術選定

調査日：2026-12-02（追加確認：2026-12-03）
**ステータス：採用案は承認済み（2026-12-03）**。導入は実装フェーズで行う。§3-1・§3-6・§3-8・§5 の「導入時に確認」とした項目は、導入時に検証して結果をこのドキュメントに反映する。

## 0. このドキュメントの読み方

### 情報の出所の区別

| 記号 | 種類 | 内容 |
|---|---|---|
| 【課題】 | 課題文で指定された事実 | 課題原文（バックエンドリポジトリの `doc/frontend-challenge.md`）の要件・制約・評価観点 |
| 【デザイン】 | 提供されたデザイン | バックエンドリポジトリの `Design/`（整理したものは [design-spec.md](design-spec.md)） |
| 【仮定】 | 今回設定した前提 | プロダクト背景・開発体制。課題文の要件ではない |
| 【方針】 | ユーザーが決めた方針 | 技術・UI の方向性として指示されたもの（Panda CSS、Oxlint、レスポンシブ方針など） |

### 事実と判断の区別

- **［公式］**：公式ドキュメント・公開パッケージのメタデータで確認した事実（出典は末尾の一覧）
- **［評価］**：このドキュメントでの評価・推奨（設計上の判断）
- **［不明］**：確認できなかった事項

バックエンドの仕様は [backend-spec.md](backend-spec.md) に従う。このドキュメントでは、開発環境に依存するパスは使わず「バックエンドリポジトリ」と表記する（ローカルパスは作業ルールとして CLAUDE.md に記載）。

---

## 1. 前提と要求

### 1-1. 前提

- 【課題】Content 1 リソースの CRUD。タイトル 1〜50 文字、本文 10〜2000 文字。実装時間の目安は 8 時間。「最近一般的な技術」を使い、選択理由を説明する。レスポンシブは加点要素
- 【仮定】中小企業の社内向けコンテンツ管理ツール。将来、検索・カテゴリ・権限を追加する。2〜3 人のエンジニアが画面単位で分担し、AI エージェントで並行開発する。共通ルール・共通コンポーネント・型定義で、実装のばらつきを抑える
- 【方針】AI が実装する割合が高いので、**人間によるレビュー・修正の負担を減らす仕組み**と、**生成→修正→検証のフィードバックの速さ**を重視する

### 1-2. 要求・制約

| ID | 要求 | 導出元 |
|---|---|---|
| R1 | サーバー状態の扱い方を 1 パターンに統一する | 【課題】CRUD ＋【仮定】ばらつき抑制 |
| R2 | API の型と実行時の検証を 1 か所で定義し、バックエンドの癖（null、キー欠落、200 の空ボディ）を境界で吸収する | backend-spec.md ＋【仮定】 |
| R3 | 入力の検証ルールを 1 か所で定義する（サーバーは文字数を検証しない） | 【課題】＋ backend-spec.md |
| R4 | デザイントークン（色・フォント・余白・角丸・ボーダー・ブレークポイント）を一元管理し、**型で強制**する | 【デザイン】＋【方針】 |
| R5 | スタイルのクラス名を命名する負担と、命名のばらつきをなくす | 【方針】CSS Modules への懸念 |
| R6 | 違反をレビューより先に機械的に検出する（型・Lint・テスト・ビルド） | 【仮定】継続的検証 |
| R7 | CI とローカルのフィードバックが速い | 【方針】AI 駆動開発 |
| R8 | バックエンドを動かさずに開発・テストできる | CLAUDE.md（DB への書き込みは事前許可制）＋【仮定】並行開発 |
| R9 | URL がページの状態を表す（共有、再読み込み、戻る・進む） | 【方針】React Router |
| R10 | 3 段階のレスポンシブ（デスクトップ／タブレット／モバイル）と、アクセシブルなドロワー | 【方針】レスポンシブ |
| R11 | 依存とツールを、少人数で保守できる範囲に抑える。将来のための先行導入はしない | 【仮定】＋【課題】8 時間 |

---

## 2. 採用する技術一覧（案）

| 領域 | 採用案 | バージョン系列［公式・2026-12-03 時点の npm の latest］ |
|---|---|---|
| ランタイム | **Node.js 26 LTS** | 26 系（Active LTS は 2026-10-28 から） |
| パッケージマネージャー | **npm** | Node に同梱 |
| UI | **React** | 19.3 系（React Router 8 の peer が `>=19.2.7`） |
| 言語 | **TypeScript（strict）** | 7.0 系（Go 実装のネイティブ版。§3-1） |
| ビルド | **Vite** | 8.4 系 |
| ルーティング | **React Router（Data Mode。ルーティングと遷移ブロックにだけ使う）** | 8.5 系 |
| サーバー状態 | **TanStack Query** | 5.108 系（`@tanstack/react-query`） |
| スキーマ・検証 | **Zod** | 4.6 系 |
| フォーム | **制御コンポーネント＋Zod**（フォームライブラリは使わない） | — |
| スタイリング | **Panda CSS** | 2.6 系（`@pandacss/dev`、`@pandacss/vite`） |
| アクセシブルな部品 | **Radix UI**（Dialog から必要なものだけ） | `@radix-ui/react-dialog` 1.3 系（一括パッケージ `radix-ui` 1.8 系もある） |
| Lint | **Oxlint** | 1.96 系 |
| 型チェック | **TypeScript（`tsc -b`。ブラウザ用 `tsconfig.app.json` と設定ファイル用 `tsconfig.node.json` に分割）** | — |
| フォーマット | **Prettier** | 3.10 系 |
| テスト | **Vitest＋React Testing Library＋MSW** | Vitest 5.1 系、`@testing-library/react` 16.3 系、MSW 3.0 系、jsdom 31 系 |
| CI | **GitHub Actions** | — |

---

## 3. 各技術の採用理由と比較

### 3-1. Node.js のバージョン互換性

#### Node.js の状況［公式］

| 対象 | 状況 |
|---|---|
| Node.js 26 | 2026-05-05 にリリース。**2026-10-28 から Active LTS**、EOL は 2029-04 の予定。現行のリリースモデル（年 2 回）で最後の LTS |
| Node.js 24 | 2026-10-20 に Maintenance LTS へ移行、EOL は 2028-04-30（NodeSource。ほかの資料と食い違いがある） |
| バックエンド | `engines: >=22`、`.node-version: 22.5.1`（別リポジトリなので、フロントエンドと統一する必要はない） |

#### 採用ツールのバージョンと Node 26 の互換性［公式：npm レジストリの `engines`、2026-12-03 時点の latest］

「engines 上の可否」は宣言された範囲に Node 26 が含まれるかどうかで、**実際に Node 26 で動かした結果ではない**。Node 26 での実機確認は、どのツールも**未実施**。

| パッケージ | バージョン | `engines.node` | Node 26（engines 上） | ネイティブ部分 |
|---|---|---|---|---|
| vite | 8.4.1 | `^20.19.0 \|\| >=22.12.0` | 可 | — |
| @vitejs/plugin-react | 6.3.1 | `^20.19.0 \|\| >=22.12.0` | 可 | — |
| vitest | 5.1.2 | `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` | **可（26 を明示）** | — |
| react-router | 8.5.3 | `>=22.22.0` | 可 | — |
| react / react-dom | 19.3.1 | 宣言なし（react は `>=0.10.0`） | 制約なし | — |
| typescript | 7.0.2 | `>=16.20.0` | 可 | **Go 実装のバイナリ**（プラットフォーム別の optionalDependencies） |
| @tanstack/react-query | 5.108.4 | 宣言なし | 制約なし | — |
| zod | 4.6.7 | 宣言なし | 制約なし | — |
| @pandacss/dev・@pandacss/vite（compiler、cli 含む） | 2.6.0 | `>=22` | 可 | **Rust 製コンパイラ**（`@pandacss/compiler-<platform>`、napi-rs）、`@parcel/watcher` |
| @radix-ui/react-dialog | 1.3.1 | 宣言なし | 制約なし | — |
| oxlint | 1.96.0 | `^20.19.0 \|\| >=22.12.0` | 可 | **Rust 製バイナリ**（`@oxlint/binding-<platform>`、同じ engines） |
| prettier | 3.10.2 | `>=14` | 可 | — |
| msw | 3.0.8 | `>=22.12.0` | 可 | — |
| @testing-library/react | 16.3.3 | `>=18` | 可 | — |
| @testing-library/user-event | 14.6.14 | `>=12` | 可 | — |
| @testing-library/jest-dom | 8.0.0 | `>=22`（peer：`vitest >=5 <6`） | 可 | — |
| jsdom | 31.0.1 | `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` | **可（26 を明示）** | — |

- ネイティブ部分は N-API（napi-rs）または独立したバイナリで、Node の ABI に依存しにくい［評価］。ただし Node 26 での動作は**［不明］**
- **TypeScript 7.0 について**：latest は Go 実装の 7.0 系（2026-07 リリース）。`tsc --noEmit` で型チェックするだけなら影響は小さい見込み［評価］。ただし、Panda の生成型や `@types/react` を TS 7 で問題なく扱えるかは**［不明］**。問題があれば 6.0 系（6.0.3）に下げる。なお、型情報を使う Oxlint（tsgolint）を将来使う場合も、同じ Go 実装を基盤にしている
- 未確認のもの：各パッケージの依存の依存（推移的依存）の engines、デプロイ先のビルド環境の Node 26 対応

#### 比較［評価］

| 観点 | Node 26 LTS | Node 24 LTS |
|---|---|---|
| 主要ツールの engines | すべて満たす | すべて満たす |
| サポート期間 | 2029-04 まで | 2028-04 まで（すでに Maintenance） |
| 実績 | LTS 入りから約 1 か月 | 長い |
| ネイティブバイナリ（Oxlint、Panda が内部で使うもの）の Node 26 対応 | engines の上では問題ない。実際の動作は**［不明］** | 実績あり |
| デプロイ先（Vercel など）のビルド環境で Node 26 を選べるか | **［不明］** | 対応している見込み［評価］ |

**結論［評価］**：**Node.js 26 LTS を採用**する。主要ツールの engines がすべて 26 を含み、Vitest は明示的にサポートしている。Active LTS で、長期運用の前提にも合う。
**導入時の確認手順**：Node 26 で `npm ci`（`panda codegen` を含む）→ `oxlint` → `tsc --noEmit` → `vitest run` → `vite build` を実行し、ローカル（macOS）と CI（Linux）の両方で通ることを確認する。
**切り戻し条件**：上記のどれかが Node 26 固有の理由で失敗する場合や、デプロイ先が 26 に対応していない場合は、**Node 24 LTS** にする。バージョンは `.node-version` と `engines` で固定し、CI でも同じバージョンを使う。

### 3-2. React＋Vite と Next.js

| 観点 | React＋Vite（SPA） | Next.js（App Router） |
|---|---|---|
| 必要な機能 | 1 画面・4 状態の CRUD UI。SPA の機能で足りる | RSC、Server Actions、ミドルウェアなどは、今回の要件では使い道がない［評価］ |
| ルーティング | React Router で `/pages/:id` | ファイルベース。ルートが少ないうちは利点が小さい |
| レイアウト管理 | ルーターのネストしたルート（`<Outlet>`）でサイドバーとメインを構成できる | `layout.tsx` で宣言的に書ける（Next の利点） |
| データ取得 | ブラウザ → NestJS API を TanStack Query で直接呼ぶ。経路は 1 本 | Server Component でのデータ取得と Client Component の TanStack Query の 2 系統ができ、使い分けのルールが必要になる |
| API との責務分担 | API は NestJS だけ | Route Handlers / Server Actions が NestJS と役割が重なる。使わないなら Next の利点も薄い |
| デプロイ | 静的ファイルのホスティング（Vercel 含む）。SPA の fallback 設定が必要 | Node サーバーまたは Vercel が前提 |
| 開発環境の複雑さ | 低い。サーバー・クライアント境界がない | `"use client"` の境界、キャッシュの仕組み、サーバーとクライアントの実行環境の違い |
| 将来の拡張 | 権限管理（UI 制御）や検索は SPA で対応できる | 認証の BFF 化や SSR が必要になれば有利 |
| 保守性・AI との相性 | 書き方が 1 系統なので、AI の出力がぶれにくい［評価］ | 書き方の選択肢（サーバー／クライアント、キャッシュの指定）が多く、ばらつく余地が大きい［評価］ |

**結論［評価］**：**React＋Vite を維持**する。Next.js を採る明確な利点（SSR、BFF、サーバー側の処理）は、既存の NestJS API があり社内ツールである前提では生かせない。逆に、サーバー・クライアント境界という書き方のばらつきの原因が増える。Vercel にデプロイすることは、Next.js を選ぶ理由にならない（Vite の SPA もデプロイできる）。
**見直し条件**：認証トークンをブラウザに置けない要件（BFF が必要）、社外公開で SSR や SEO が必要、など。

### 3-3. React Router

#### 事実［公式］

- 3 つのモード：Declarative（`<BrowserRouter>`：URL とコンポーネントの対応付け、ナビゲーション）、Data（`createBrowserRouter` と `<RouterProvider>`：loader / action / pending 状態などを追加）、Framework（Data Mode を Vite プラグインで包み、型安全なルートや SSR などを追加）。機能は下位のモードに積み上がっていく
- **`useBlocker`（と `usePrompt`）は Framework / Data Mode でだけ使える。Declarative Mode では使えない**（公式ドキュメントに「Not available with Declarative」）
- `useBeforeUnload` は 3 つのモードすべてで使える
- 最新は 8.5.3（React `>=19.2.7`、Node `>=22.22.0`）

#### 比較［評価］

| モード | 未保存時の遷移ブロック | TanStack Query との責務の重なり | 構成の複雑さ |
|---|---|---|---|
| Declarative | **使えない**（自前でガードを作るか、遷移元すべてにチェックを入れる必要がある） | なし | 最小 |
| **Data（loader / action を使わない）** | `useBlocker` が使える | loader / action を使わなければ重ならない | ルート定義を `createBrowserRouter` の配列で書くだけ。Declarative とほぼ同じ |
| Framework | 使える | loader と Query が重なる。SSR などは不要 | Vite プラグイン、ルートモジュールの規約 |

**結論［評価］**：**Data Mode を採用し、使うのはルーティングと `useBlocker` だけ**にする。データの取得・更新は TanStack Query が担当し、**loader / action / `useFetcher` / `<Form>` は使わない**ことをルール化する（CLAUDE.md や Lint で明文化することを検討）。
Declarative Mode を第一候補とする方針だったが、「SPA 内の遷移を `useBlocker` で制御し、`beforeunload` だけには頼らない」という要件（§8）と、公式の仕様が両立しないため、Data Mode に変更した（2026-12-03 承認）。

**ルート案**：`/` → 先頭のページ（またはページ未選択の状態）へ、`/pages/:id` → ページの表示・編集。存在しない ID は「見つからない」として表示する（backend-spec.md §6）。

### 3-4. TanStack Query（維持）

- 採用理由［評価］：作成・更新・削除のあとの一覧と詳細の同期を、`useQuery` / `useMutation` / `invalidateQueries` の 1 パターンに固定できる（R1）。ローディングとエラーの状態は、基本実装（§8）の表示にそのまま使える。将来の検索は queryKey にパラメータを足すだけで済む
- 比較：fetch＋自作フック（書き方がばらつく）、SWR（mutation の表現力）、RTK Query（Redux 前提で重い）、React Router の loader（ルート単位で、ルート以外のコンポーネントからの再取得や mutation の管理が弱い［評価］）
- ルール：queryKey は 1 つのモジュールで定義する（例：`contentKeys.all`、`contentKeys.detail(id)`）

### 3-5. Zod（維持。用途を明確化）

API レスポンスとフォーム入力では、スキーマの**厳しさが違う**ため、分けて定義する。ルールの出所は 1 つのモジュール（例：`content/schema`）に集める。

| 用途 | スキーマ | 厳しさ | 使う場所 | 失敗時 |
|---|---|---|---|---|
| **API レスポンス** | `contentSchema`：`id: number`、`title` / `body`：string・null・キー欠落を許して `string \| null` に正規化、日時は文字列 | **寛容**（サーバーの実際のデータを受け入れる）。文字数は検証しない | API クライアント（fetch のラッパー）の中だけ。画面には正規化した型だけを渡す | 例外を投げ、TanStack Query のエラー状態にする（握りつぶさない） |
| **空ボディ（存在しない ID）** | スキーマに渡す前に「見つからない」と判定する | — | API クライアント | 「見つからない」専用のエラー型 |
| **フォーム入力** | `titleInputSchema`（1〜50）、`bodyInputSchema`（10〜2000） | **厳密**（課題の制約） | 編集コンポーネントで `safeParse` し、エラー表示と保存ボタンの disabled を制御 | 入力欄の下にメッセージを表示 |
| **リクエスト送信前** | 入力スキーマを mutation の直前で再検証 | 厳密 | mutation 関数 | 送信しない |

- 型は `z.infer` で導出し、手書きの重複定義を作らない（R2）
- 文字数の数え方（`length` / コードポイント / 書記素）は未確定（§10）。入力スキーマの 1 か所を直せば済む構造にする
- フォームライブラリ（React Hook Form）は使わない。入力欄が 1 つずつのインライン編集で、状態は `useState` で足りる（R11）

### 3-6. スタイリング：Panda CSS

#### 事実［公式］

- 最新は v2（2.6.0）。Vite との統合は **`@pandacss/vite` プラグイン**が主な方法（PostCSS 経由も選べる）。プラグインはフレームワークのプラグインより前に置く
- ビルド時にソースを静的に解析し、`styled-system/`（`css()`、recipes、patterns、トークンの型など）を生成する。`"prepare": "panda codegen"` を入れておけば、`styled-system` を gitignore したままで `tsc` やエディタが型を参照できる
- Vite プラグインは「`styled-system` を生成し、CSS を注入し、保存のたびに両方を最新に保つ。別の watcher は不要」。一方で「プラグインは Vite の中でしか動かない。`prepare` は、Vite の起動前に `styled-system` を読む `tsc` とエディタのためのもの」
- `panda codegen --watch` は config の変更を監視して再生成する
- `strictTokens`（トークンのある `color`・`bg` などで、トークン以外の値を禁止）と `strictPropertyValues`（値の候補が決まっているプロパティで不正な値を禁止）は v2 にも存在する（既定は false）
- v2 は「生成しなくなったファイルを削除しない」。不要な生成物を消すには `panda codegen --clean`
- **v2 はプリセットを自動で含まない**（「None are added for you」）。`@pandacss/preset-base`（ユーティリティ・条件・shorthand）を入れないと、`color` などがトークンと結び付かず `strictTokens` が効かない。導入時に確認済み（2026-12-04）：preset-base だけを入れ、汎用テーマの `@pandacss/preset-panda` は入れない（デザイン外の色トークンを使えなくするため）
- Chakra UI v3（3.38.0）は「現在は実行時に Emotion を使う」と明記している。将来は Panda CSS に着想を得たゼロランタイムに移行する予定

#### 比較［評価］

| 観点 | **Panda CSS** | CSS Modules | Linaria | vanilla-extract | Tailwind CSS | Chakra UI v3 |
|---|---|---|---|---|---|---|
| 型安全性 | ◎ トークン・プロパティ・variant に型がある | △ 標準ではクラス名の参照に型がない | ○ TS で書けるが、トークンの型は自作 | ◎ | △ クラス文字列（IDE 拡張で補完できるが、型ではない） | ◎ |
| トークン管理 | ◎ `tokens` / `semanticTokens` を config に一元化し、型を生成 | △ CSS 変数を自分で管理 | △ 自作 | ○ `createTheme` / contract | ○ `@theme` | ◎ |
| クラス名の命名 | ◎ 不要（atomic） | × 個別に命名が必要 | × 必要 | △ 必要（style の変数名） | ◎ 不要 | ◎ 不要 |
| AI 生成との相性 | ○ 型が出力を制約し、recipe でパターンが固定される。ただし静的解析の制約（下記）を守らせる必要がある | △ 命名のばらつき | △ | ○ | ◎ 学習データが最も多い | ○ |
| レビューのしやすさ | ○ スタイルがコンポーネント内のオブジェクトとして読める。トークン名で意図がわかる | ○ CSS として読みやすいが、ファイルの往復が必要 | ○ | ○ | △ 長いクラス文字列の差分が読みにくい | ○ |
| CSS の自由度 | ○ ほぼすべて書ける。任意値も使える | ◎ | ◎ | ◎ | ○ | ○ |
| レスポンシブ | ◎ `{ base, md, lg }` の条件オブジェクト。ブレークポイントもトークン | ○ メディアクエリを手書き | ○ | ○ | ◎ `md:` の接頭辞 | ◎ |
| アクセシビリティ | — スタイリングだけ（部品は §3-7） | — | — | — | — | ◎ 部品にアクセシビリティが組み込まれている |
| Vite との統合 | ○ 専用プラグイン＋codegen | ◎ 標準で対応 | △ Babel / wyw-in-js の変換が必要 | ○ プラグイン | ◎ 公式プラグイン | ○ |
| CI の速度 | ○ codegen と静的解析の分だけ追加 | ◎ | △ 変換のコスト | ○ | ◎ | ○ |
| ランタイムコスト | ◎ ゼロ | ◎ ゼロ | ◎ ゼロ | ◎ ゼロ | ◎ ゼロ | △ Emotion が実行時に動く |
| 導入・保守コスト | △ config、codegen、生成物の扱い、静的解析の制約を学ぶ必要 | ◎ | △ | △ | ○ | △ 部品の見た目を【デザイン】に合わせて上書きする必要 |

#### 採用理由［評価］

- **R4・R5 に直接応える**：トークンの型で「ガイドライン外の色や余白」をコンパイル時に検出でき（`strictTokens: true` と `strictPropertyValues: true` を有効にする）、クラス名の命名とその議論が不要になる
- **recipe でボタンの 4 状態（primary / secondary / normal / icon × hover / pressed / disabled）を宣言的に定義**でき、【デザイン】のガイドラインと 1 対 1 で対応させられる
- **ランタイムがゼロ**：Chakra v3（Emotion）より実行時のコストが小さい

#### 不採用の理由［評価］

- **CSS Modules**：命名負担と型のなさ（R5）。トークンの強制には Stylelint などの追加の仕組みが必要
- **Linaria**：ゼロランタイムだが、Babel 系の変換を Vite に組み込む必要がある。トークンの型やバリエーション管理は自作になり、Panda の recipe に相当するものがない
- **vanilla-extract**：型安全でトークン管理も強い。ただしスタイルを `.css.ts` に分けて名前を付ける必要があり、命名負担が残る（R5）。responsive などのユーティリティは Sprinkles の追加設定が必要
- **Tailwind CSS**：AI との相性と速度は最もよい。ただしクラス文字列には型がなく、トークン外の任意値（`p-[13px]`）を型で防げない。長いクラス文字列は差分レビューの負担になる。【方針】の型安全性・レビュー負担の重視と合わない
- **Chakra UI v3**：部品とアクセシビリティが揃うが、実行時に Emotion を使い、既製の見た目を【デザイン】に合わせて上書きするコストが大きい。また「スタイリングの選定」と「部品ライブラリの選定」が一体になり、別々に判断できない

#### デメリットと対策［評価］

| デメリット | 対策 |
|---|---|
| **静的解析の制約**：`css()` に実行時の変数を渡すと、CSS が生成されず、エラーも出ない | ①見た目のバリエーションは recipe の variant で表す。②本当に動的な値（幅など）は CSS 変数＋`style` 属性で渡す。③このルールを CLAUDE.md に明記し、AI に守らせる。④ビルドの成果物を目視や E2E で確認する（将来） |
| codegen の生成漏れ（型エラーや実行時の欠落） | 下記「コード生成と実行順序」 |
| 学習コスト（config、tokens、recipes、patterns） | 使う API を `css`、`cva` / `sva`、recipe、一部の patterns（`stack`、`flex`）に限定する |
| v2 での仕様変更 | 公式の v2 ドキュメントだけを参照する。v0 / v1 の記事や AI の古い知識に頼らない（ルール化する） |

#### コード生成と実行順序

`styled-system/` を必要とするのは **`tsc`、エディタ、Vitest、Vite**。このうち Vite（dev と build）は**プラグインが自分で生成する**ので、事前の codegen がなくても動く［公式］。**事前の codegen が必須なのは `tsc` とエディタ**。Vitest は `vite.config` のプラグインを読み込む想定だが、テストの実行時にプラグインが生成まで行うかは**［不明］**（公式に記載なし）。

| 場面 | 生成のタイミング | 注意点［評価］ |
|---|---|---|
| clone 直後・依存の更新後 | `npm ci` / `npm install` の `prepare` で `panda codegen` | `prepare` が npm ci で実行されることは、今回 npm の現行ドキュメントを取得できず**［不明］**（一般的な npm の挙動では実行される）。導入時に CI のログで確認する |
| `npm run dev` | Vite プラグインが保存のたびに更新 | — |
| **`panda.config.ts` を変更したとき** | dev サーバーは config の変更を追跡する［公式：config の依存ファイルを追跡する旨の記述］。ただし、**dev サーバーを起動していないときの `tsc` とエディタは古い型のまま** | config を変えたら `panda codegen` を実行するルールにする。`typecheck` スクリプトの先頭に codegen を入れて、生成漏れの余地をなくす（下記） |
| 不要になった recipe などの削除 | v2 は古い生成物を消さない［公式］ | 削除を伴う変更のあとは `panda codegen --clean` |
| CI | `npm ci` の `prepare` で生成 | 各ジョブは独立した環境なので、**ジョブごとに `npm ci` が生成する**（§5） |

**スクリプト案**：

| スクリプト | 内容 | 理由 |
|---|---|---|
| `prepare` | `panda codegen` | clone 直後からエディタで型が効く |
| `codegen` | `panda codegen --clean` | 手動で作り直すとき |
| `typecheck` | `panda codegen && tsc -b` | config の変更後に codegen を忘れても、型チェックは最新の生成物で行われる。codegen は数秒程度の見込み［評価・未計測］ |
| `test` | `vitest run` | Vitest がプラグイン経由で生成しない場合に備え、`prepare` の生成物を前提にする。導入時に、`styled-system` を消した状態で `vitest run` が通るかを確認し、通らなければ `test` にも `panda codegen &&` を付ける |
| `build` | `vite build` | プラグインが生成する。型チェックは `typecheck` が担当するので、`tsc && vite build` にはしない（CI での重複を避ける） |

**実行順序**：`npm ci`（prepare で codegen）→ `lint` / `typecheck` / `test` / `build`。lint（Oxlint）と format は生成物を必要としない（`styled-system/` は Oxlint・Prettier の対象から除外する）。

#### 動的なスタイルの使い分けルール［評価。公式の推奨に基づく］

公式は「実行時の値にスタイルを頼らないこと。代わりに recipe、CSS 変数、`data-*` 属性を検討すること」「ビルド時に静的に解析できない値は機能しない」としている。これに沿って、次の順で選ぶ。

| 状況 | 使う手段 | 例 |
|---|---|---|
| ① 値が有限で、デザインで決まっている（ボタンの種類、サイズ、選択中かどうか） | **config recipe の variant**（部品の見た目）または **`cva`**（その場の小さなバリエーション）。条件で切り替えるときも、`css()` には**リテラルのオブジェクトだけ**を書き、variant 名を渡す | `button({ visual: 'primary' })`、`menuItem({ selected: isSelected })` |
| ② 状態が DOM の属性として表せる（開閉、選択、無効） | **`data-*` 属性や ARIA 属性＋条件スタイル**（`_disabled`、`_expanded`、`&[data-state=open]` など） | ドロワーの開閉（Radix が `data-state` を付ける）、`aria-current` |
| ③ 値が実行時にしか決まらない連続値（幅、位置、ユーザーが決める色） | **CSS 変数**：`css()` 側は `var(--x)` を参照する静的な値にし、値は `style={{ '--x': value }}` で渡す。トークンの値を渡すときは `token.var()` を使う | 将来のサイドバー幅の可変化など。今回の課題では該当なしの見込み |
| ④ config recipe の variant を、props 経由で**変数として**渡す必要がある（例：`<Button visual={visual}>` の `visual` が実行時に決まる） | **`staticCss`** でその recipe の variant を事前に生成する（`recipes: { button: [{ visual: ['*'] }] }` など） | 共通部品のボタンを、利用側から variant 指定で使うとき |

- **禁止**：`css({ color: someVariable })`、`css({ width: `${n}px` })`、テンプレート文字列でのクラス名の組み立て。この種のコードは CSS が生成されないのにエラーにならない
- **staticCss の扱い**：生成量が増えるので、`'*'` は variant が少ない recipe に限る（公式も「`'*'` が大きな集合に展開されると警告する」）。`css` への staticCss（任意のプロパティ値の事前生成）は使わない（トークン外の値を許す抜け道になる）
- **config recipe と `cva` の違い**：config recipe は「ソースで使われていると判断できた variant の CSS だけを生成する」。`cva` は「定義した時点ですべての variant を atomic なクラスとして生成する」［公式］。そのため、④の問題が起きるのは config recipe だけ。共通部品（`components/ui`）は config recipe＋必要な staticCss、機能側のちょっとしたバリエーションは `cva` にする
- **検出**：公式の Lint ルール `no-dynamic-styling` は ESLint プラグイン（`@pandacss/eslint-plugin`）にあり、Oxlint では使えない［評価：Oxlint の JS プラグインは alpha］。当面は CLAUDE.md のルールとレビュー、画面での確認で防ぐ。Oxlint の JS プラグインが安定したら導入を再検討する

### 3-7. UI コンポーネントライブラリとの関係

スタイリング（Panda CSS）とアクセシブルな部品の選定は**別に判断する**。

| 部品 | 方針［評価］ | 理由 |
|---|---|---|
| Button / IconButton / TextField / Textarea / MenuItem | **自作**（ネイティブ要素＋Panda の recipe） | 【デザイン】に固有の見た目。アクセシビリティはネイティブ要素で担保できる |
| **モバイルのドロワー**（サイドバー） | **Radix Dialog を採用** | フォーカストラップ、Esc で閉じる、背景のスクロール禁止、閉じたときのフォーカスの戻り、`aria-modal` を自作するコストが高い。基本実装（レスポンシブ）で必要になる |
| 削除の確認ダイアログ（追加仕様） | 採用する場合は Radix の AlertDialog | 同上 |
| 省略したタイトルの全文表示（ポリッシュ） | 採用する場合は Radix Tooltip、または `title` 属性 | Tooltip はキーボード・ホバー・タッチへの対応が難しい |
| Dropdown Menu | 今は不要 | — |

- 比較［評価］：**Radix UI**（ヘッドレスで普及度が高く、AI の知識も多い）／Ark UI（Panda と同じ Chakra チームの製品で相性はよいが、普及度で劣る）／ネイティブ `<dialog>`（依存はないが、スクロールの禁止やアニメーションは自作。ドロワーとしての挙動を揃えるコストがある）。
- Radix は部品ごとのパッケージ（`@radix-ui/react-dialog` 1.3.1）と、全部品をまとめた `radix-ui`（1.8.1）の両方が公開されている［公式：npm］。使う部品だけを入れるため、部品ごとのパッケージを使う（R11）［評価］。

### 3-8. Lint・フォーマット・型チェック

#### 事実［公式］

- Oxlint の組み込みプラグイン：既定で有効なのは eslint / typescript / unicorn / oxc。既定で無効なのは **react**（eslint-plugin-react-hooks、react-refresh 相当のルールを含む。React Compiler 系のルールは実験的で既定では無効）、react-perf、**jsx-a11y**、**import**、**vitest**、jsdoc、promise など
- 設定で `plugins` を指定すると、既定のセットは上書きされる（必要なものはすべて列挙する）
- **プラグインを有効にしても、ルールはカテゴリの設定に従ってしか有効にならない**。既定で有効なカテゴリは `correctness` だけ（ほかに suspicious / pedantic / perf / style / restriction / nursery がある）
- `overrides`（`files` の glob）でディレクトリごとにルールを変えられる。`--print-config` で最終的な設定を出力できる
- 型情報を使う Lint は `oxlint-tsgolint`（TypeScript の Go 実装がベース）で `--type-aware` を付けて実行する
- JS プラグイン（ESLint 互換）は **alpha**（semver の対象外）
- フォーマッターの Oxfmt もある（公式に「recommended choice」とあるが、安定度の表記はない）

#### ツールの責務

| ツール | 責務 | 補足［評価］ |
|---|---|---|
| **Oxlint** | 静的解析：eslint・typescript・unicorn・oxc（既定）＋ react・jsx-a11y・import（明示）、テストファイルだけ vitest | 型情報を使う Lint は当面使わない（`tsc` で十分。速度を優先）。ESLint 専用のプラグインは使わない。必要になったら JS プラグイン（alpha）より先に代替ルールを探す |
| **TypeScript** | 型チェック（`tsc -b`。`noEmit` のプロジェクト参照）。Panda の生成型を含む | トークン違反の検出もここで行う |
| **Prettier** | フォーマット | Oxfmt は安定度の表記がないので見送る（将来の検討） |
| **Vitest** | テスト | — |

- ESLint との比較［評価］：ESLint は独自ルールとプラグインの幅で優れるが、AI 駆動開発で頻繁に回すフィードバックの速度で Oxlint が有利。今回必要な react-hooks、jsx-a11y、import のルールは Oxlint に組み込まれているので、ESLint 専用のプラグインに頼る必要は今のところない
#### プラグインとルールの設定［公式の事実に基づく評価］

「組み込まれている」ことと「有効になっている」ことは別。**react・jsx-a11y・import・vitest はどれも既定で無効**なので、`plugins` に明示する。さらに、**有効になるのは各プラグインの correctness カテゴリのルールだけ**なので、ほかのカテゴリにある必要なルールは `rules` で個別に有効にする。

| ルール | カテゴリ［公式］ | `plugins` に入れるだけで有効か | 設定方針 |
|---|---|---|---|
| `react/rules-of-hooks` | **pedantic** | **無効** | **`error` を明示する**（最重要。入れ忘れると Hooks のルール違反を検出できない） |
| `react/exhaustive-deps` | correctness | 有効 | `error` を明示する（意図を残すため） |
| `react/jsx-key` | correctness | 有効 | そのまま |
| `react/only-export-components`（react-refresh 相当） | restriction | 無効 | `warn` で有効にする（HMR が効かなくなるのを防ぐ） |
| `jsx-a11y/alt-text`、`label-has-associated-control`、`no-autofocus`、`click-events-have-key-events` など | correctness | 有効 | そのまま |
| `import/no-cycle` | restriction | 無効 | `error` で有効にする（機能間の循環参照を防ぐ） |
| `import/no-self-import` | suspicious | 無効 | `error` で有効にする |
| `import/no-duplicates` | style | 無効 | `error` で有効にする（自動修正あり） |
| `vitest/expect-expect`、`vitest/no-focused-tests` | correctness | 有効 | テストファイル（`**/*.test.{ts,tsx}`）にだけ効くよう `overrides` で vitest プラグインを有効にする。override の `plugins` が基本設定に追加されるのか置き換えるのかは**［不明］**なので、`--print-config` で確認し、置き換えになる場合は全体の `plugins` に含める。jest プラグインは不要（vitest プラグインは独立）［公式の例から判断］ |
| `eslint/no-restricted-imports` | restriction | 無効 | 機能間の import 制限に使う（下記） |

- **カテゴリの方針**：`correctness` を `error`、`suspicious` を `warn` にする。`pedantic`、`style`、`restriction` はカテゴリ単位では有効にせず、上の表のように必要なルールだけを個別に有効にする（一括で有効にすると、意図しない指摘で AI の修正ループが増える）
- **確認できていないこと［不明］**：ルール一覧の「Default」列の意味は公式で説明されておらず、各 correctness ルールが実際に有効になっているかは推定。**導入時に `oxlint --print-config` で最終的な設定を確認し、各ルールに違反するコードを 1 つずつ書いて検出されることを確かめる**。存在しないルール名を書いたときにエラーになるかも公式に記載がないので、同じ方法で確認する

#### 機能間の import 制限

| 制限したい内容 | 実現方法 | 実現できるか |
|---|---|---|
| 循環参照の禁止 | `import/no-cycle` | **できる**［公式］ |
| 機能の内部ファイルへの直接 import を禁止（`features/content/api/client` ではなく `features/content` の公開 API を使わせる） | `no-restricted-imports` の `patterns`（gitignore 形式の `group`）で `@/features/*/*` を禁止する | **できる見込み**［評価］。パス別名（`@/`）での import を前提とする |
| `features/A` から `features/B` への import を禁止 | `overrides` で `src/features/content/**` に対して、`@/features/*` を禁止し自機能だけを除外する `no-restricted-imports` を書く | **機能ごとに override を書けば実現できる見込み**［評価］。gitignore 形式の否定パターン（`!`）で自機能を除外できるかは**［不明］**。できなければ `regex` で表現する |
| 相対パス（`../../features/...`）での抜け道を塞ぐ | `import/no-relative-parent-imports`（親ディレクトリへの相対 import を禁止）を有効にし、ディレクトリをまたぐ import はすべて `@/` 経由にする | **できる見込み**［評価］。`no-restricted-imports` が相対パスを照合するかは公式に記載がなく**［不明］**なので、相対 import そのものを禁止して回避する |
| ESLint の `import/no-restricted-paths`（zone 指定）や eslint-plugin-boundaries に相当する宣言的な境界定義 | **Oxlint には相当するルールがない**［公式のルール一覧で見つからない］ | **できない**。機能が増えて override の記述が負担になったら、dependency-cruiser などの別ツールを検討する |

- 結論［評価］：今回の規模（`features/content` の 1 機能）では、`no-cycle`＋`no-relative-parent-imports`＋`no-restricted-imports`（公開 API 経由に限定）で十分。機能同士の禁止は、2 つ目の機能を追加するときに override を足す
- 上の「見込み」は、導入時に違反コードを書いて検出されることを確かめる

### 3-9. テスト（維持）

| ツール | 役割・理由［評価］ |
|---|---|
| Vitest | Vite と設定を共有できる。Node 26 を明示的にサポート［公式］ |
| React Testing Library | ユーザー視点のテスト。実装の詳細（Panda のクラス名など）に依存しない |
| MSW | バックエンドなしでテスト・開発できる（R8）。200 の空ボディや DELETE の 500 も再現できる。ハンドラーを API の挙動の共通定義にする |

**「有効なテスト」の候補**：①入力スキーマの境界値（0 / 1 / 50 / 51 文字、9 / 10 / 2000 / 2001 文字）、②API クライアントでの正規化（null、キー欠落、空ボディ、204）、③編集フロー（検証エラーで保存できない、保存すると表示が更新される）。

---

## 4. 不採用とした技術・方式（まとめ）

| 技術・方式 | 理由（詳細は該当する節） |
|---|---|
| Next.js | §3-2。NestJS API と役割が重なり、サーバー・クライアント境界でばらつく |
| React Router Declarative Mode | §3-3。`useBlocker` が使えない［公式］ |
| React Router Framework Mode / loader・action | §3-3。TanStack Query と役割が重なる |
| fetch＋自作フック、SWR、RTK Query | §3-4 |
| React Hook Form | §3-5。単一項目の編集には過剰 |
| CSS Modules、Linaria、vanilla-extract、Tailwind CSS | §3-6 |
| Chakra UI v3、MUI などスタイル付きの UI ライブラリ | §3-6、§3-7。Emotion の実行時コスト、【デザイン】の上書きコスト、スタイリングと部品の判断が一体になる |
| ESLint（＋プラグイン） | §3-8。速度を優先。必要なルールは Oxlint に組み込みで揃っている |
| Oxfmt | §3-8。安定度が確認できない |
| Redux / Zustand / Jotai | 共有すべきグローバルなクライアント状態がない |
| `beforeunload` だけで未保存を保護する方式 | §8。SPA 内の遷移では発火しない |

---

## 5. CI の実行方針

### npm scripts（それぞれ単独で実行できるようにする）

| スクリプト | 内容 |
|---|---|
| `format:check` | `prettier --check .` |
| `lint` | `oxlint` |
| `typecheck` | `panda codegen && tsc -b`（§3-6「コード生成と実行順序」） |
| `test` | `vitest run` |
| `build` | `vite build`（Panda のプラグインが生成と CSS の出力を行う） |
| `prepare` | `panda codegen`（`npm ci` / `npm install` のときに実行される想定。§3-6） |

### GitHub Actions の構成［評価］

```
各ジョブ共通: checkout → setup-node（node-version-file: .node-version、cache: npm）→ npm ci（prepare で codegen）
├─ static   : format:check ＋ lint
├─ typecheck: typecheck
├─ test     : test
└─ build    : build
```

- `concurrency`（`group: ${{ github.workflow }}-${{ github.ref }}`、`cancel-in-progress: true`）で、同じブランチへの連続した push では古い実行を取り消す［公式の構文］
- 具体的な workflow ファイルは実装フェーズで作る

### 依存のインストールとキャッシュ［公式の事実］

- `actions/setup-node` の `cache: npm` は **npm のグローバルキャッシュ**を保存する。**`node_modules` は保存しない**（「The action does not cache `node_modules`」）。現行は v7。`node-version-file` で `.node-version` を読める。公式の例のマトリクスに Node 26 がある
- `npm ci` は、既存の `node_modules` があれば削除してからインストールする
- 公開リポジトリでは、標準の GitHub ホストランナーは無料。非公開リポジトリでは、含まれる利用分（分単位）を消費する。ジョブごとの分の切り上げについては、今回確認したページに記載がなかった**［不明］**

### 実行時間の検討［評価。実測ではない］

| 構成 | 実時間（push から結果まで） | 消費する計算時間 | 失敗の見つけやすさ |
|---|---|---|---|
| **4 ジョブ並列（採用）** | 「準備＋最も遅いジョブ」。準備（checkout、setup-node、キャッシュの復元、`npm ci`、codegen）を 1 回分しか待たない | 準備 × 4 回分＋各処理 | ◎ どの検査が失敗したかがジョブ名でわかり、ほかの検査の結果も同時に得られる |
| 1 ジョブで順に実行 | 「準備＋全処理の合計」 | 準備 × 1 回分＋各処理 | △ 先の検査が失敗すると後の検査が実行されない（`if: always()` などで回避は可能） |
| 準備ジョブ＋`node_modules` を artifact で受け渡し | 準備ジョブの完了を待つぶん、並列より遅くなりやすい | — | ○ |

- **判断**：準備の大部分は `npm ci` で、npm キャッシュが効いていれば数十秒程度の見込み（依存の規模からの推測。未計測）。各処理（Oxlint、Prettier、TS 7 の `tsc`、Vitest、Vite 8 のビルド）はどれも数秒〜数十秒の見込みなので、**4 並列の実時間は 1 ジョブで順に実行するのと比べて同程度か、やや短い**。計算時間は準備の重複分だけ増えるが、公開リポジトリなら費用はかからず、非公開でも今回の規模では小さい
- 並列を採る主な理由は速度より、**失敗した検査が一目でわかり、全検査の結果が 1 回の push で揃うこと**（AI エージェントが修正すべき箇所を CI の結果から特定しやすい）
- **`node_modules` はキャッシュしない**：`npm ci` は `node_modules` を削除するので、`node_modules` のキャッシュと組み合わせると無駄になる。`node_modules` をキャッシュして `npm ci` を省く方法もあるが、その場合は `prepare`（codegen）が実行されず、Node のバージョンやネイティブバイナリのずれも起きやすい。setup-node の公式の方式（グローバルキャッシュ＋`npm ci`）に従う
- **codegen はジョブごとに実行される**（`npm ci` の `prepare`）。生成物をジョブ間で受け渡すより単純で、数秒程度の見込み［評価・未計測］
- **ネイティブバイナリの注意［評価］**：Oxlint・Panda・TypeScript 7 はプラットフォーム別のパッケージ（optionalDependencies）を使う。macOS で作った `package-lock.json` から Linux の CI で正しいバイナリが入るかは、最初の CI 実行で確認する（npm には、optionalDependencies とロックファイルの扱いに関する既知の問題が過去にあった）
- **見直し条件**：CI の実時間が数分を超え、準備の重複が支配的になったら、static と typecheck を 1 ジョブにまとめるなどしてジョブ数を減らす。実測値は導入後に記録する

### 重複処理の回避

- `vite build` は型チェックをしない（`tsc` と重複しない）。`vitest` も型チェックをしない（設定で有効にしない）
- codegen は `prepare` と `typecheck` の先頭の 2 回実行される。2 回目は config の変更後の生成漏れを防ぐための意図的な重複（数秒程度の見込み）
- ローカルでも同じ scripts を使い、AI エージェントには「変更後は `lint`、`typecheck`、`test` を実行する」ルールを与える（CLAUDE.md に追記するのは実装フェーズ）

---

## 6. レスポンシブ対応を踏まえた技術選定

| 画面幅 | 方針【方針】 | 技術的な実現［評価］ |
|---|---|---|
| デスクトップ | サイドバーを常に表示（【デザイン】の 280px） | Panda の条件スタイル `{ lg: ... }` |
| タブレット | サイドバーを折りたためる | 折りたたみ状態は UI 状態（`useState`）。開閉ボタンは IconButton（`aria-expanded`、`aria-controls`） |
| モバイル | サイドバーをドロワーにし、編集領域を全幅にする | **Radix Dialog** をドロワーとして使う（§3-7）。ページを選んだら閉じる |

- **ブレークポイント**は Panda のトークンとして定義し、具体的な値は実際の UI で決める（未確定。【デザイン】の 1440px 幅のレイアウト（280＋40＋1080＋40）が収まらなくなる幅が目安）
- 1 つのコンポーネントで条件スタイルを使って切り替え、デバイスごとに別のコンポーネントを作らない。ただし、ドロワーと常時表示のサイドバーでは DOM の構造が違うので、`useMediaQuery` のような分岐は最小限にとどめる（実装時に判断する）
- 本文編集時のフッター非表示など、【デザイン】の状態ごとのレイアウトの違いもトークンと条件スタイルで表す
- タッチ操作：ホバーがない環境でも操作できること（削除ボタンなどをホバーでしか表示しない、という作りにしない）

---

## 7. デザイントークンの管理方針

### 決定事項【方針】

- 背景色は **`#F5F8FA` を正とする**（ガイドラインの「背景色 (Light)」）。画面の一部（サイドバー下部のボタン領域、区切り線）にある `#F6F8FA` は誤差として扱い、`#F5F8FA` に統一する
- 画面キャプチャの微妙な差より、明示的なガイドラインを優先する
- トークンは Panda の config（`panda.config.ts`）に一元化する。コンポーネントでの色や寸法の直書きは禁止する

### トークン設計［評価］

2 層構造にする。**コンポーネントは semantic token だけを参照する**。

| 層 | 例 | 出典 |
|---|---|---|
| 基本トークン（`tokens`） | `colors.blue.500 = #4CB3F8`、`colors.blue.600 = #3C8EC4`、`colors.blue.700 = #347CAB`、`colors.blue.focus = #32A8F8`、`colors.gray.800 = #333333`、`colors.gray.300 = #B3B3B3`、`colors.gray.150 = #E6E6E6` など | design-spec.md §3、§5 |
| 意味トークン（`semanticTokens`） | `colors.bg.canvas`（`#F5F8FA`）、`colors.bg.surface`（白）、`colors.text.default`（`#333333`）、`colors.text.selected`（`#32A8F8`）、`colors.action.primary.{default,hover,pressed}`、`colors.border.focus` | 【デザイン】の用途 |
| フォント | `fonts.body = "Noto Sans JP", sans-serif`。`fontSizes`：title 24 / body 16 / caption 12 / minimum 10。`fontWeights`：regular 400 / bold 700。`lineHeights`：title 40px | design-spec.md §4 |
| 余白 | 【デザイン】の実測値（10 / 20 / 26 / 30 / 40）を spacing のトークンにする | design-spec.md §2 |
| 角丸 | `radii`：sm 4（ボタン、メニュー行）/ md 8（カード、入力欄）/ lg 16（右ペイン） | design-spec.md §2 |
| ボーダー | `borders`：input 1px `#4CB3F8` / secondary ボタン 2px `#4CB3F8` | design-spec.md §5 |
| サイズ | `sizes`：sidebar 280、button.height 40、button.width 90、icon 24 | design-spec.md §2、§5 |
| ブレークポイント | `breakpoints`：未確定（§6） | — |
| 状態 | ボタンの hover / pressed / disabled は **recipe の variant ＋条件**（`_hover`、`_active`、`_disabled`）で表す。フォーカス表示は `_focusVisible` に共通のリングを定義する（【デザイン】に定義がないので独自に決める） | design-spec.md §5 |

- 「テキスト-ライト」（`#4D4D4D` / `#808080` が不一致）や「プライマリー `#0087FF`」など、画面で使われていない色はトークンにしない（必要になったら決める）
- この決定は design-spec.md の §3 と未確定事項 #12 にも反映済み（2026-12-03）

---

## 8. 未確定の UI/UX 仕様

| 区分 | 項目 | 方針［評価］ | 関係する技術 |
|---|---|---|---|
| **基本実装** | ローディング表示 | 一覧と詳細の取得中、保存中（ボタンを disabled＋表示） | TanStack Query の状態 |
| 基本実装 | ページ 0 件の空状態 | 「ページがありません」＋作成への導線 | — |
| 基本実装 | API エラーの表示 | 取得の失敗、保存の失敗、見つからない（空ボディ）、DELETE の 500 を区別する | Zod（境界）、Query の error |
| 基本実装 | キーボードのフォーカス表示 | すべての操作要素に `:focus-visible` のリング | Panda の `_focusVisible` |
| 基本実装 | レスポンシブ | §6 | Panda、Radix Dialog |
| **追加仕様** | タイトル編集中に本文編集へ切り替えるときの未保存確認 | **ルート遷移ではない**ため `useBlocker` の対象外。画面内の編集状態（どちらを編集中か、変更があるか）を 1 か所で持ち、切り替え時に確認する | 自作フック（例：`useEditSession`） |
| 追加仕様 | 本文編集中にタイトル編集へ切り替えるときの未保存確認 | 同上 | 同上 |
| 追加仕様 | 未保存のまま別ページへ移動するときの確認 | **SPA 内の遷移**：`useBlocker`（Data Mode）。**ブラウザの再読み込み・タブを閉じる操作**：`useBeforeUnload` または `beforeunload`（ブラウザ標準のダイアログ） | React Router、ブラウザ API |
| 追加仕様 | ページ削除時の確認ダイアログ | 採用する場合は Radix AlertDialog | Radix |
| **ポリッシュ** | タイトルの文字数カウンター | 入力スキーマの上限から表示する | Zod スキーマの定数 |
| ポリッシュ | メニュー項目のホバー表示 | semantic token に hover 色を追加する | Panda |
| ポリッシュ | 長いタイトルの省略表示 | `text-overflow: ellipsis`（1 行） | Panda |
| ポリッシュ | 省略されたタイトルの全文表示 | Radix Tooltip または `title` 属性 | Radix |

- **優先順位**：課題の必須要件 → 基本実装 → 追加仕様 → ポリッシュ。追加仕様とポリッシュは、採用する項目を個別に決め、README に「追加仕様」として書く
- `beforeunload` だけで SPA 内の遷移を制御する設計にはしない（SPA 内の遷移では発火しないため）

---

## 9. 将来の機能拡張を見据えた設計方針［評価］

| 方針 | 内容 | 想定する拡張 |
|---|---|---|
| 機能単位のディレクトリ | `features/content/`（api、schema、hooks、components）、`components/ui/`（デザインシステムの部品）、`lib/`（API クライアントの基盤）。機能同士の直接 import を禁止する | 検索、カテゴリ、権限を `features/*` として追加 |
| API 境界の一本化 | fetch は `lib/api` のクライアントだけが呼ぶ。レスポンスは Zod で正規化する | エンドポイントの追加、認証ヘッダーの付与 |
| queryKey の規約 | 機能ごとに key factory を定義する | 検索パラメータ付きの一覧、カテゴリ別の一覧 |
| URL を状態の基盤に | 選択中のページや検索条件は URL に置く | `/pages?q=`、`/categories/:id` |
| デザインシステムの層 | tokens → recipes → `components/ui` → 機能のコンポーネント。機能側では生の色や寸法を書かない | 画面の追加でも一貫性を保つ |
| 権限 | 現時点では作らない。将来は Context で現在のユーザーを提供し、UI を出し分ける想定 | 権限管理 |

### 将来検討する技術

| 技術 | 検討する条件 |
|---|---|
| React Hook Form | 複数の項目を持つフォーム（カテゴリ設定、詳細検索など）が登場したとき |
| Radix のほかの部品（Dropdown Menu、Select など） | 該当する UI が必要になったとき |
| Storybook | 共通コンポーネントが増え、担当者間でカタログが必要になったとき |
| Playwright（E2E） | 使い捨てのテスト用 DB を用意でき、バックエンドへの書き込みを安全に行えるようになったとき |
| OpenAPI からの型生成 | バックエンドの Swagger 定義が実際の挙動と一致するようになったとき |
| Oxlint の型情報付き Lint（tsgolint） | 型情報が必要なルール（floating promises など）の需要が出たとき |
| Oxfmt | 安定版であることが確認でき、Prettier と互換の整形が保証されたとき |
| Oxlint の JS プラグイン | ESLint 専用のルールがどうしても必要になり、alpha を脱したとき |

---

## 10. トレードオフ・未確定事項

### 主なトレードオフ［評価］

| 選択 | 得るもの | 払うもの |
|---|---|---|
| Panda CSS | 型安全なトークン、命名不要、recipe、ゼロランタイム | 静的解析の制約、codegen、学習コスト、v2 の情報量（AI の知識が古い可能性） |
| Oxlint | 速度 | ESLint の独自ルールやプラグインの幅。JS プラグインは alpha |
| React Router Data Mode | `useBlocker` | Declarative より少しだけ構成が増える。loader / action を使わないルールの徹底が必要 |
| Node 26 | 長いサポート期間 | LTS 入りからの期間が短い。ネイティブバイナリやデプロイ先の対応は［不明］ |
| CI の 4 ジョブ並列 | 失敗箇所の明確さ、全検査の結果が同時に揃う | 準備（`npm ci`）の重複による計算時間 |
| Radix Dialog | ドロワーのアクセシビリティ | 依存が 1 つ増える |

### 未確定事項

採用案は承認済み（2026-12-03）。以下は、導入時の確認や仕様の決定が必要だった事項と、その結果（2026-12-05 時点）。

| # | 項目 | 確認・決定の方法 | 重要度 | 結果 |
|---|---|---|---|---|
| 1 | 追加仕様（未保存確認、削除確認）とポリッシュのうち、どれを実装するか | ユーザーが決定 | 高 | 未実装。候補として README に記載 |
| 2 | Oxlint の各ルール（特に `react/rules-of-hooks`）が実際に有効か、存在しないルール名の扱い、override の `plugins` の挙動 | 導入時に `--print-config` と違反コードで確認（§3-8） | 高 | 確認済み。`rules-of-hooks` は pedantic のため明示的に有効化し、違反コードで検出されることを確認。override で vitest プラグインが効くことも確認。存在しないルール名の扱いは未確認 |
| 3 | Node 26 でツールチェーン全体が動くか（macOS とCI の Linux）、デプロイ先の Node 26 対応 | 導入時に実機で確認（§3-1） | 中 | macOS と CI（Linux）の Node 26.13.1 で、インストール・Lint・型チェック・テスト・ビルドが通ることを確認。デプロイ先は未確認 |
| 4 | TypeScript 7 で Panda の生成型や `@types/react` を問題なく扱えるか | 導入時に `typecheck` で確認。問題があれば 6.0 系へ（§3-1） | 中 | TypeScript 7.0.2 で問題なし |
| 5 | `npm ci` で `prepare` が実行されること、Vitest の実行時に Panda の生成が必要か | 導入時に CI のログと、`styled-system` を消した状態での `vitest run` で確認（§3-6） | 中 | `npm install` / `npm ci` で `prepare` が実行されることを確認。Vitest 単独での生成の要否は未確認（CI は `npm ci` で生成済み）。また、v2 はプリセットを自動で含まないため `@pandacss/preset-base` が必要だった |
| 6 | 機能間の import 制限（`no-restricted-imports` の否定パターン、相対パスの扱い） | 導入時に違反コードで確認（§3-8） | 中 | 未設定。`import/no-cycle` のみ有効。機能が 1 つのため見送り |
| 7 | ブレークポイントの具体的な値、タブレットでの折りたたみの挙動（アイコンだけ残すか、完全に隠すか） | 実際の UI で決める | 中 | 未実装（レスポンシブ対応は未着手） |
| 8 | 文字数の数え方（`length` / コードポイント / 書記素） | ユーザーが決定 | 中 | `length` で数える |
| 9 | CI の実測時間と、macOS で作ったロックファイルで Linux 用のネイティブバイナリが入るか | 最初の CI 実行で確認（§5） | 低 | 各ジョブ 10〜40 秒程度。ロックファイルに Linux 用のバイナリが含まれ、CI で動作することを確認 |
| 10 | Noto Sans JP の読み込み方法（Google Fonts か、自前で配信するか） | 実装時に決める | 低 | Google Fonts |
| 11 | GitHub Actions を課題の提出物に含めるか | ユーザーが決定 | 低 | 含める（`.github/workflows/ci.yml`） |

---

## 出典（2026-12-02 確認、2026-12-03 追加）

- Node.js：[Evolving the Node.js Release Schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)、[NodeSource: Node.js versions](https://nodesource.com/blog/nodejs-versions-lts-eol-outdated-release-risks)
- Vite：[vite@latest package.json](https://unpkg.com/vite@latest/package.json)、[Vite 8 告知](https://vite.dev/blog/announcing-vite8)
- Vitest：[vitest@latest package.json](https://unpkg.com/vitest@latest/package.json)
- React Router：[useBlocker](https://reactrouter.com/api/hooks/useBlocker)、[Picking a Mode](https://reactrouter.com/start/modes)、[react-router@latest package.json](https://unpkg.com/react-router@latest/package.json)
- Panda CSS：[Using Vite](https://panda-css.com/docs/installation/vite)、[CLI](https://panda-css.com/docs/references/cli)、[Config](https://panda-css.com/docs/references/config)、[Static CSS](https://panda-css.com/docs/guides/static)、[Dynamic styling](https://panda-css.com/docs/guides/dynamic-styling)、[Config recipes](https://panda-css.com/docs/recipes/config-recipe)、[Upgrading to v2](https://panda-css.com/docs/get-started/upgrading-to-v2)、[@pandacss/dev package.json](https://unpkg.com/@pandacss/dev@latest/package.json)、[@pandacss/vite package.json](https://unpkg.com/@pandacss/vite@latest/package.json)
- Oxc：[Built-in Plugins](https://oxc.rs/docs/guide/usage/linter/plugins)、[Configuration](https://oxc.rs/docs/guide/usage/linter/config)、[Config file reference](https://oxc.rs/docs/guide/usage/linter/config-file-reference)、[CLI](https://oxc.rs/docs/guide/usage/linter/cli)、[Rules](https://oxc.rs/docs/guide/usage/linter/rules)、[react/rules-of-hooks](https://oxc.rs/docs/guide/usage/linter/rules/react/rules-of-hooks)、[import/no-cycle](https://oxc.rs/docs/guide/usage/linter/rules/import/no-cycle)、[eslint/no-restricted-imports](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports)、[JS Plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins)、[tsgolint](https://github.com/oxc-project/tsgolint)、[Oxfmt](https://oxc.rs/docs/guide/usage/formatter)、[oxlint package.json](https://unpkg.com/oxlint@latest/package.json)
- Chakra UI：[Installation](https://chakra-ui.com/docs/get-started/installation)
- 各パッケージのバージョンと engines：npm レジストリ（`https://registry.npmjs.org/<パッケージ名>/latest`、2026-12-03 取得）
- GitHub Actions：[actions/setup-node](https://github.com/actions/setup-node)、[advanced usage](https://github.com/actions/setup-node/blob/main/docs/advanced-usage.md)、[Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)、[Concurrency](https://docs.github.com/en/actions/using-jobs/using-concurrency)
- npm：[npm ci（v8 のドキュメント。現行版のページは今回取得できなかった）](https://docs.npmjs.com/cli/v8/commands/npm-ci)
