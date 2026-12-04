import { ApiError, requestJson } from '@/lib/api/client'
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

/**
 * ページを新規作成する。タイトル・本文は空（null）のまま作成し、表示では「無題」とする
 * （新規作成時の初期値は送らない方針）
 */
export async function createContent(): Promise<Content> {
  const data = await requestJson('/content', { method: 'POST', body: JSON.stringify({}) })
  return contentSchema.parse(data)
}

/**
 * ページを削除する。
 * バックエンドは削除済みの ID にも 500 を返すため、500 のときはページがまだあるかを確かめ、なければ削除済みとして扱う
 */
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
