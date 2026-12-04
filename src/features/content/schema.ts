import { z } from 'zod'

// サーバーの実際のデータを受け入れる寛容な定義。文字数などの入力ルールは inputSchema で検証する

/** title / body は null のことも、キー自体がないこともあるため、null にそろえる */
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
