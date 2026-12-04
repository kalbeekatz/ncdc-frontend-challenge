import { ApiError, requestJson } from '@/lib/api/client'
import { type Content, contentListSchema, contentSchema } from './schema'

export class ContentNotFoundError extends Error {
  constructor(id: number) {
    super(`ページ（ID: ${id}）が見つかりません`)
    this.name = 'ContentNotFoundError'
  }
}

/** サーバーは並び順を保証しないため、ID 順（作成順）に並べる */
export async function fetchContents(): Promise<Content[]> {
  const data = await requestJson('/content')
  // parse が新しい配列を返すため、sort してよい
  return contentListSchema.parse(data).sort((a, b) => a.id - b.id)
}

/** サーバーは存在しない ID に 200 と空のボディを返すため、それを「見つからない」とする */
export async function fetchContent(id: number): Promise<Content> {
  const data = await requestJson(`/content/${id}`)
  if (data === null) {
    throw new ContentNotFoundError(id)
  }
  return contentSchema.parse(data)
}

/** タイトルと本文は別々に保存するため、どちらか 1 つだけを送る */
export type ContentUpdate = { title: string } | { body: string }

/** 存在しない ID には 200 と空のボディが返るため、取得と同じく「見つからない」とする */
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

export async function createContent(): Promise<Content> {
  const data = await requestJson('/content', { method: 'POST', body: JSON.stringify({}) })
  return contentSchema.parse(data)
}

/** サーバーは削除済みの ID にも 500 を返すため、500 のときはページが残っているかを確かめる */
export async function deleteContent(id: number): Promise<void> {
  try {
    await requestJson(`/content/${id}`, { method: 'DELETE' })
  } catch (error) {
    if (error instanceof ApiError && error.status === 500 && (await isAlreadyDeleted(id))) {
      return
    }
    throw error
  }
}

async function isAlreadyDeleted(id: number): Promise<boolean> {
  try {
    await fetchContent(id)
    return false
  } catch (error) {
    return error instanceof ContentNotFoundError
  }
}
