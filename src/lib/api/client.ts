// fetch を直接呼ぶのはこのモジュールだけにする。
// HTTP レベルの異常はここで扱い、データの形の検証は各機能のスキーマで行う

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message = `API エラー（ステータス ${status}）`) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** ボディが空（204、または 200 で空）なら null を返す。null の意味（見つからない、など）は呼び出し側が決める */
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
