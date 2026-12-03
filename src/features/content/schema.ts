import { z } from 'zod'

// API レスポンスのスキーマ。サーバーの実際のデータを受け入れる「寛容な」定義にし、
// 文字数などの入力ルールはここでは検証しない（docs/tech-selection.md §3-5）。

/** title / body は null や、キー自体がないことがある（docs/backend-spec.md §5）。どちらも null にそろえる */
const nullableText = z
  .string()
  .nullish()
  .transform((value) => value ?? null)

export const contentSchema = z.object({
  id: z.number(),
  title: nullableText,
  body: nullableText,
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const contentListSchema = z.array(contentSchema)

export type Content = z.infer<typeof contentSchema>
