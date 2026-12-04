import { http, HttpResponse } from 'msw'
import { API_BASE_URL } from '@/lib/api/client'
import { server } from '@/test/server'

export type StoredContent = {
  id: number
  title: string | null
  body: string | null
  createdAt: string
  updatedAt: string
}

export const timestamps = {
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}

/**
 * 結合テスト用の、簡易的なバックエンドの模擬（一覧・詳細・作成・更新・削除）。
 * 変更は一覧・詳細に反映される。実際のバックエンドと同じく、存在しない ID の取得・更新には 200 と空のボディを、
 * 削除には 500 を返す（docs/backend-spec.md §6）
 */
export function setupFakeContentApi(initialContents: StoredContent[]) {
  let contents = [...initialContents]
  const findById = (id: unknown) => contents.find((c) => c.id === Number(id))

  server.use(
    http.get(`${API_BASE_URL}/content`, () => HttpResponse.json(contents)),
    http.get(`${API_BASE_URL}/content/:id`, ({ params }) => {
      const content = findById(params.id)
      return content ? HttpResponse.json(content) : new HttpResponse(null, { status: 200 })
    }),
    http.post(`${API_BASE_URL}/content`, () => {
      const id = Math.max(0, ...contents.map((c) => c.id)) + 1
      // タイトル・本文を送らずに作成すると null になる
      const content: StoredContent = { id, title: null, body: null, ...timestamps }
      contents = [...contents, content]
      return HttpResponse.json(content, { status: 201 })
    }),
    http.delete(`${API_BASE_URL}/content/:id`, ({ params }) => {
      if (!findById(params.id)) {
        return new HttpResponse(null, { status: 500 })
      }
      contents = contents.filter((c) => c.id !== Number(params.id))
      return new HttpResponse(null, { status: 204 })
    }),
    http.put(`${API_BASE_URL}/content/:id`, async ({ params, request }) => {
      const update = (await request.json()) as Partial<StoredContent>
      contents = contents.map((c) => (c.id === Number(params.id) ? { ...c, ...update } : c))
      const content = findById(params.id)
      return content ? HttpResponse.json(content) : new HttpResponse(null, { status: 200 })
    }),
  )
}
