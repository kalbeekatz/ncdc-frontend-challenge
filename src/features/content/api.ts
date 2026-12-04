import { requestJson } from '@/lib/api/client'
import { type Content, contentListSchema, contentSchema } from './schema'

/** 指定した ID のページが存在しない */
export class ContentNotFoundError extends Error {
  constructor(id: number) {
    super(`ページ（ID: ${id}）が見つかりません`)
    this.name = 'ContentNotFoundError'
  }
}

/** 全ページを取得する。サーバーは並び順を保証しないので、作成順（ID 順）に並べる */
export async function fetchContents(): Promise<Content[]> {
  const data = await requestJson('/content')
  // parse が新しい配列を返すので、sort で並べ替えても元のデータは変わらない
  return contentListSchema.parse(data).sort((a, b) => a.id - b.id)
}

/** 1 ページを取得する。サーバーは存在しない ID に 200 と空のボディを返すので、それを「見つからない」とする */
export async function fetchContent(id: number): Promise<Content> {
  const data = await requestJson(`/content/${id}`)
  if (data === null) {
    throw new ContentNotFoundError(id)
  }
  return contentSchema.parse(data)
}

/** 更新する項目。タイトルと本文は別々に保存するので、どちらか 1 つだけを送る */
export type ContentUpdate = { title: string } | { body: string }

/**
 * ページを更新する。サーバーは部分更新に対応しており、送った項目だけが変わる。
 * 存在しない ID には 200 と空のボディが返るので、取得と同じく「見つからない」とする
 */
export async function updateContent(id: number, update: ContentUpdate): Promise<Content> {
  const data = await requestJson(`/content/${id}`, {
    method: 'PUT',
    body: JSON.stringify(update),
  })
  if (data === null) {
    throw new ContentNotFoundError(id)
  }
  return contentSchema.parse(data)
}
