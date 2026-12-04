import { http, HttpResponse } from 'msw'
import { API_BASE_URL } from '@/lib/api/client'
import { server } from './server'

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
 * 結合テスト用の、簡易的なバックエンドの模擬（一覧・詳細・更新）。
 * 更新した内容は一覧・詳細に反映される。存在しない ID には、実際のバックエンドと同じく 200 と空のボディを返す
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
    http.put(`${API_BASE_URL}/content/:id`, async ({ params, request }) => {
      const update = (await request.json()) as Partial<StoredContent>
      contents = contents.map((c) => (c.id === Number(params.id) ? { ...c, ...update } : c))
      const content = findById(params.id)
      return content ? HttpResponse.json(content) : new HttpResponse(null, { status: 200 })
    }),
  )
}
