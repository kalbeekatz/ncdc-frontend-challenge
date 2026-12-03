# バックエンド仕様

調査日：2026-12-02
対象：`~/ghq/github.com/ncdcdev/recruit-frontend`（コミット `e930592`）

## 確度の区分

| 区分 | 意味 |
|---|---|
| **仕様記載** | README・課題原文・Swagger 定義に明記されている |
| **ソースコード確認済み** | 今回、ソースコード（依存ライブラリの実装を含む）を読んで裏付けた |
| **ユーザー提供の実機確認結果** | ユーザーが事前にサーバーを起動して確認した結果（今回は再実行していない） |
| **ソースから推定** | ソースコードの読解から導いたが、実機では確かめていない |
| **未確認** | 資料・ソースから判断できない |

今回のフェーズでは、サーバーの起動・API の呼び出し・DB ファイルの参照は行っていない。

---

## 1. 起動環境

| 項目 | 内容 | 区分 | 出典 |
|---|---|---|---|
| Node.js | `>=22` | 仕様記載 | `package.json` の `engines.node` |
| npm | `>=10` | 仕様記載 | `package.json` の `engines.npm` |
| Node.js（固定バージョン） | `22.5.1` | ソースコード確認済み | `.node-version` |
| ポート | `3000` | ソースコード確認済み | `src/main.ts:24` |
| Swagger UI | `/api` | ソースコード確認済み | `src/main.ts:23` |
| Swagger JSON | `/api-json` | ユーザー提供の実機確認結果 | NestJS の `SwaggerModule.setup` の既定動作。ソースに明示的な記述はない |
| DB | SQLite `data/dev.sqlite` | ソースコード確認済み | `ormconfig.ts` |
| フレームワーク | NestJS 11 / TypeORM 0.3.31 / class-validator 0.14.1 | ソースコード確認済み | `package.json`、`node_modules/*/package.json` |

> **注意**：README には Node のバージョン要件の記載がない。根拠は `package.json` の `engines` と `.node-version` のみ。
> `.node-version` の 22.5.1 は、Vite 7 以降が要求する Node 22.12+ を満たさない（→ [tech-selection.md](tech-selection.md#3-1-nodejs-のバージョン互換性)）。

### 起動手順（README 記載）

```bash
npm install
npm run migration:run   # DB に書き込む操作
npm run build
npm run start
```

DB の初期化（README 記載）：`cp ./data/bk-dev.sqlite ./data/dev.sqlite`

> `data/dev.sqlite` の更新日時（2026-12-02 00:03）は `bk-dev.sqlite`（2026-12-01 23:27）より新しい。ユーザーの実機確認で書き込みが行われた可能性があり、現在の DB は初期状態と異なる可能性がある（**未確認**：DB ファイルは開いていない）。

---

## 2. API 一覧

| メソッド | パス | 内容 | 正常時ステータス | 出典 |
|---|---|---|---|---|
| GET | `/content` | 全ページ取得 | 200 | `src/content/content.controller.ts:29-38` |
| GET | `/content/:id` | ページ詳細取得 | 200 | 同 `:40-51` |
| POST | `/content` | ページ新規作成 | 201 | 同 `:53-63` |
| PUT | `/content/:id` | ページ更新 | 200 | 同 `:65-80` |
| DELETE | `/content/:id` | ページ削除 | 204 | 同 `:82-93`（`@HttpCode(204)`） |

### CORS（ソースコード確認済み：`src/main.ts:16-20`）

- `origin: '*'`
- `allowedHeaders: 'Origin, X-Requested-With, Content-Type, Accept'`
- 許可メソッドは指定がないため、`cors` パッケージの既定値（GET, HEAD, PUT, PATCH, POST, DELETE）になる（**ソースから推定**）
- ユーザー提供の実機確認結果：別ポートからのアクセスが可能

---

## 3. データ構造

### Content（`src/entities/content.entity.ts`）

| フィールド | 型（API レスポンス） | DB 定義 | null | 区分 |
|---|---|---|---|---|
| `id` | number | `integer PRIMARY KEY AUTOINCREMENT` | 不可 | ソースコード確認済み |
| `title` | string \| null | `varchar(100)` | 可 | ソースコード確認済み |
| `body` | string \| null | `varchar(2000)` | 可 | ソースコード確認済み |
| `createdAt` | string（ISO 8601、UTC） | `datetime NOT NULL DEFAULT (datetime('now'))` | 不可 | 下記参照 |
| `updatedAt` | string（ISO 8601、UTC） | 同上 | 不可 | 下記参照 |

DB 定義の出典：`src/migrations/1654132039433-createTables.ts:8`

#### DB のカラム定義と文字数制約

- `title` は `varchar(100)`、`body` は `varchar(2000)`。
- SQLite は `varchar(n)` の長さを強制しない（SQLite の型アフィニティの仕様）。そのため DB 側でも文字数は制限されない（**ソースから推定**）。
  - ユーザー提供の実機確認結果「51 文字のタイトル、2001 文字の本文も保存できた」と一致する。
- DB 定義の `title` の長さ 100 は、課題要件（50 文字）と一致しない。

#### createdAt / updatedAt の形式

- SQLite には `YYYY-MM-DD HH:MM:SS` 形式（タイムゾーンなし、UTC）で保存される（`datetime('now')` は UTC）。
- TypeORM の SQLite ドライバは読み出し時に、空白を `T` に置き換え、末尾に `Z` を付けてから `Date` に変換する（**ソースコード確認済み**：`node_modules/typeorm/driver/sqlite-abstract/AbstractSqliteDriver.js:253-277`）。
- JSON 化すると `Date#toJSON()` によって `"2025-04-04T00:00:00.000Z"` 形式の ISO 8601（UTC、`Z` 付き）になる（**ソースから推定**）。
  - Swagger の example も `'2025-04-04T00:00:00.000Z'`（**仕様記載**：`content.entity.ts:37,44`）。
- 実際のレスポンス例：**未確認**（今回は API を呼び出していない）。

---

## 4. リクエスト仕様とバリデーション

### DTO（`src/content/content.dto.ts`）

`CreateContentDTO` と `UpdateContentDTO` は同じ定義になっている。

```ts
@IsOptional() @IsString() title?: string;
@IsOptional() @IsString() body?: string;
```

### ValidationPipe の設定（`src/main.ts:21`）

`new ValidationPipe()` をオプションなしで使っている。つまり：

| オプション | 値 | 影響（ソースから推定） |
|---|---|---|
| `whitelist` | false | DTO にないプロパティ（例：`id`, `createdAt`, `foo`）も除去されずに通過する |
| `forbidNonWhitelisted` | false | 未定義プロパティでもエラーにならない |
| `transform` | false | `:id` パスパラメータは string のまま service に渡る |

### バリデーション仕様

| 観点 | 内容 | 区分 |
|---|---|---|
| 型チェック | `title` / `body` が文字列以外なら 400 | ソースコード確認済み（`@IsString`）＋ユーザー提供の実機確認結果（`{"title":123}` で 400） |
| 必須チェック | なし。両方とも省略できる | ソースコード確認済み（`@IsOptional`） |
| null | `@IsOptional` は null も「値なし」として扱うので、`{"title": null}` は検証を通る | ソースから推定（class-validator の仕様） |
| 空文字 | `""` は `@IsString` を満たすので通る | ソースから推定 |
| 文字数制限 | **なし**。課題の 1〜50 / 10〜2000 文字はサーバー側で検証されない | ソースコード確認済み＋ユーザー提供の実機確認結果 |

---

## 5. エンドポイント別の挙動

### POST `/content`（新規作成）

- 最小リクエストボディ：`{}`（**ソースコード確認済み**：DTO が全項目省略可）
  - ボディなしでも動作する可能性があるが **未確認**。フロントでは `{}` 以上を送る。
- 省略時の初期値：`title` / `body` は DB 上 `NULL`（nullable カラムに値を渡さないため）（**ソースから推定**）。
- レスポンス：`repository.save()` の戻り値（**ソースコード確認済み**：`content.service.ts:14-22`）。
  - `id`、`createdAt`、`updatedAt` が含まれる見込み（TypeORM が insert 後に生成値を取得するため）（**ソースから推定**）。
  - 省略した `title` / `body` は `undefined` のため、**JSON のキー自体が含まれない**可能性がある（**ソースから推定**）。フロントでは「キーがない」「null」の両方に備える。
- **注意**：新規作成直後のページは `title` / `body` が null（または空）であり、課題のバリデーション条件（1 文字以上、10 文字以上）を満たさない。新規作成時に初期値を送るか、空のまま作成するかは設計判断が必要（§10）。

### PUT `/content/:id`（更新）

処理（`content.service.ts:24-29`）：

1. `findOneBy({ id })` で存在確認
2. `update({ id }, { ...dto })` でボディをそのまま更新
3. `findOneBy({ id })` で再取得して返す

- **部分更新**：`title` のみ・`body` のみの送信に対応している（**ソースコード確認済み**：DTO が全項目省略可で、受け取ったプロパティだけが `update` に渡る）。ユーザー提供の実機確認結果とも一致する。
- レスポンス：更新後の Content 全体（200）。
- `{}`（更新項目なし）を送った場合：TypeORM の `UpdateQueryBuilder` が `UpdateValuesMissingError` を投げ、**500 になる可能性が高い**（**ソースから推定**：`node_modules/typeorm/query-builder/UpdateQueryBuilder.js:432`）。フロントでは空の更新を送らない。
- `whitelist` が無効なため、DTO にないプロパティ（`createdAt` など）を送ると、そのまま `update` に渡る（**ソースから推定**）。フロントでは `title` / `body` 以外を送らない。

### DELETE `/content/:id`（削除）

- 正常時：`repository.remove(entity)` → 204、ボディなし（**ソースコード確認済み**）。

---

## 6. 存在しない ID に対する挙動

### 原因：`undefined` と `null` の取り違え

TypeORM 0.3 の `findOneBy` は、該当行がないと **`null`** を返す（**ソースコード確認済み**：`node_modules/typeorm/entity-manager/EntityManager.js:633-642`、`getOne()` の戻り値）。
一方、バックエンドの service / controller は `=== undefined` で存在チェックしているため、**チェックが常に素通りする**（**ソースコード確認済み**）。

| メソッド | 処理の流れ | 結果 | 区分 |
|---|---|---|---|
| GET `/content/:id` | `findOne` → `null` → controller の `res === undefined` は false → `null` を返す | **200・空ボディ** | ソースコード確認済み＋ユーザー提供の実機確認結果 |
| PUT `/content/:id` | `findOneBy` → `null` → service の `=== undefined` は false → `update`（0 件更新、エラーなし）→ 再取得で `null` → controller の `=== undefined` は false → `null` を返す | **200・空ボディ** | ソースコード確認済み＋ユーザー提供の実機確認結果 |
| DELETE `/content/:id` | `findOneBy` → `null` → service の `=== undefined` は false → `repository.remove(null)` | **500** | 下記参照 |

#### DELETE が 500 になる具体的な原因

1. `content.service.ts:31`：`findOneBy({ id })` が `null` を返す
2. `content.service.ts:32`：`if (deleteContent === undefined)` は false のため、早期 return しない
3. `content.service.ts:33`：`this.contentRepository.remove(null)` を呼ぶ
4. `EntityManager.remove` → `EntityPersistExecutor.execute()` の先頭で `if (!this.entity || typeof this.entity !== "object")` に該当し、`MustBeEntityError`（`TypeORMError` のサブクラス）で reject される（**ソースコード確認済み**：`node_modules/typeorm/persistence/EntityPersistExecutor.js:37-38`、`node_modules/typeorm/error/MustBeEntityError.js:8`）
5. `MustBeEntityError` は NestJS の `HttpException` ではないため、既定の例外フィルターが **500 Internal Server Error** として返す（**ソースから推定**：NestJS の標準動作）
6. controller の `if (res == null) throw new BadRequestException()`（`:91`）は、例外が先に発生するため到達しない

**結論**：ソースコード上は、存在しない ID への DELETE は「場合がある」ではなく**常に 500** になると考えられる。

> 既存の確認結果は「500 になる場合がある」。今回のソースコード調査では、500 にならない分岐は見つからなかった。ただし実機での再確認はしていない（相違点として報告）。

### その他

- `:id` に数値以外（例：`abc`）を渡した場合：`transform` が無効で `ParseIntPipe` もないため、文字列のまま `findOneBy` に渡る。結果は存在しない ID と同じ挙動になると考えられる（**ソースから推定、未確認**）。

---

## 7. 一覧取得の並び順

- `findAll` は `this.contentRepository.find()` を引数なしで呼んでいる（**ソースコード確認済み**：`content.service.ts:36-38`）。
- `order` の指定はない。SQL に `ORDER BY` が付かないため、**並び順は保証されない**。
  - SQLite では実際には rowid（≒ id）順で返ることが多いが、仕様としては保証されない（**ソースから推定**）。
- フロントエンドで並び順を決める必要がある（例：`id` の昇順）。

---

## 8. 初期データ

- 初期データを投入する処理（seed）はソースコードにない。マイグレーションはテーブル作成だけ（**ソースコード確認済み**：`src/migrations/1654132039433-createTables.ts`）。
- 初期データは `data/bk-dev.sqlite` に入っていると考えられる（README の復元手順から推定）。
- 以下は **ユーザー提供の実機確認結果** のみで、ソースコードからは確認できない（DB ファイルは開いていない）：
  - 初期データは 2 件
  - 初期データの本文に改行は含まれていない

---

## 9. ユーザー提供の実機確認結果（一覧）

ユーザーが事前に確認した結果。今回は再実行していない。ソースコードとの照合結果を右列に示す。

| 確認結果 | ソースとの照合 |
|---|---|
| GET `/content` は初期データ 2 件を返す | 件数はソースから確認不可 |
| GET `/content/:id` は正常な ID なら 200 | 一致 |
| POST `/content` は 201 | 一致（NestJS の POST 既定値） |
| PUT `/content/:id` は更新後のデータを 200 で返す | 一致 |
| DELETE `/content/:id` は正常削除で 204 | 一致（`@HttpCode(204)`） |
| CORS 許可、別ポートからアクセス可能 | 一致（`origin: '*'`） |
| Swagger UI が表示される | 一致（`/api`） |
| PUT はタイトルのみ・本文のみの部分更新が可能 | 一致 |
| `{"title":123}` は 400 | 一致（`@IsString`） |
| 初期データの本文に改行なし | ソースから確認不可 |
| 51 文字のタイトル、2001 文字の本文も保存できた | 一致（文字数検証なし、SQLite は varchar 長を強制しない） |
| 存在しない ID への GET は 200・空レスポンス | 一致 |
| 存在しない ID への PUT は 200・空レスポンス | 一致 |
| 存在しない ID への DELETE は 500 になる場合がある | ソース上は**常に 500**（§6） |

---

## 10. フロントエンド実装時の注意点と対応方針

> ここに挙げるのは方針の候補で、実装はまだしていない。どれを採用するかは設計時に確定する。

| # | バックエンドの制約 | フロントエンドの対応方針（候補） | 重要度 |
|---|---|---|---|
| 1 | 文字数制限がサーバーにない | クライアント側で、タイトル 1〜50 文字・本文 10〜2000 文字を検証し、満たさないときは保存させない（保存ボタンの disabled、エラーメッセージ）。検証ルールは 1 か所に定義してテスト対象にする（定義方法は [tech-selection.md](tech-selection.md) を参照） | 高 |
| 2 | 新規作成時、title / body が null | 「＋」で作成するときに初期値（例：タイトル「無題」など）を送るか、null のまま作成して表示側で補うかを決める。null のまま一覧に出すと空行になる | 高 |
| 3 | title / body が null、またはキー自体がない | 型を `string \| null`（＋省略可）として扱い、表示時にフォールバックする | 高 |
| 4 | 存在しない ID の GET / PUT が 200・空ボディ | `response.ok` だけでなく、ボディが空（`null` や空文字）かどうかも確認し、「見つからない」として扱う。空ボディに対して `response.json()` を呼ぶと例外になる点に注意 | 高 |
| 5 | 存在しない ID の DELETE が 500 | 他のタブなどで既に削除済みの場合に起こりうる。エラー表示したうえで一覧を再取得する | 中 |
| 6 | 一覧の並び順が保証されない | フロント側で `id`（または `createdAt`）でソートする | 中 |
| 7 | PUT に `{}` を送ると 500 の可能性 | 変更がないときは送信しない。タイトルと本文は別々に保存するので、それぞれ 1 項目だけ送る | 中 |
| 8 | DTO 外のプロパティも通ってしまう | 送信するのは `title` / `body` のみ | 中 |
| 9 | 日時は UTC の ISO 8601 文字列 | 表示する場合は `Date` / `Intl.DateTimeFormat` でローカル時刻に変換する | 低 |
| 10 | DELETE 成功時はボディなし（204） | `response.json()` を呼ばない | 中 |
| 11 | 実機確認で DB が変化する | 書き込み系の動作確認は事前許可制。終わったら README の手順で初期化する | 中 |
| 12 | 本文の改行 | デザイン画像では本文に段落（空行）がある。初期データには改行がない（ユーザー提供）。改行を保持して表示するか（例：`white-space: pre-wrap`）を決める | 低 |
