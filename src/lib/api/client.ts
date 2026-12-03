// fetch を直接呼ぶのはこのモジュールだけにする（docs/tech-selection.md §9）。
// HTTP レベルの異常（ステータス、空のボディ、204）はここで扱い、
// データの形の検証と正規化は各機能のスキーマ（Zod）で行う。

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

/** 2xx 以外のステータスが返った */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message = `API エラー（ステータス ${status}）`) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * API にリクエストを送り、レスポンスのボディを返す。
 * ボディが空（204、または 200 で空）のときは null を返す。
 * バックエンドは存在しない ID に対して 200 と空のボディを返すため（docs/backend-spec.md §6）、
 * null をどう扱うか（見つからない、など）は呼び出し側が決める。
 */
export async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  const text = await response.text()
  if (text === '') {
    return null
  }
  return JSON.parse(text) as unknown
}
