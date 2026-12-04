import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'
import { API_BASE_URL, ApiError } from '@/lib/api/client'
import { server } from '@/test/server'
import {
  ContentNotFoundError,
  createContent,
  deleteContent,
  fetchContent,
  fetchContents,
  updateContent,
} from './api'

const timestamps = {
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}

describe('fetchContents', () => {
  it('ID 順に並べ替え、null やキーのない title / body を null にそろえる', async () => {
    server.use(
      http.get(`${API_BASE_URL}/content`, () =>
        HttpResponse.json([
          { id: 3, title: 'C', body: null, ...timestamps },
          { id: 1, title: null, body: 'body', ...timestamps },
          { id: 2, ...timestamps },
        ]),
      ),
    )

    const contents = await fetchContents()

    expect(contents.map((c) => c.id)).toEqual([1, 2, 3])
    expect(contents[0]).toMatchObject({ title: null, body: 'body' })
    expect(contents[1]).toMatchObject({ title: null, body: null })
  })

  it('サーバーエラーは ApiError にする', async () => {
    server.use(http.get(`${API_BASE_URL}/content`, () => new HttpResponse(null, { status: 500 })))

    await expect(fetchContents()).rejects.toBeInstanceOf(ApiError)
  })
})

describe('fetchContent', () => {
  it('200 と空のボディ（存在しない ID）は ContentNotFoundError にする', async () => {
    server.use(
      http.get(`${API_BASE_URL}/content/999`, () => new HttpResponse(null, { status: 200 })),
    )

    await expect(fetchContent(999)).rejects.toBeInstanceOf(ContentNotFoundError)
  })

  it('形が想定と違うレスポンスはエラーにする（握りつぶさない）', async () => {
    server.use(http.get(`${API_BASE_URL}/content/1`, () => HttpResponse.json({ id: 'one' })))

    await expect(fetchContent(1)).rejects.toBeInstanceOf(ZodError)
  })
})

describe('updateContent', () => {
  it('200 と空のボディ（存在しない ID）は ContentNotFoundError にする', async () => {
    server.use(
      http.put(`${API_BASE_URL}/content/999`, () => new HttpResponse(null, { status: 200 })),
    )

    await expect(updateContent(999, { title: 'x' })).rejects.toBeInstanceOf(ContentNotFoundError)
  })
})

describe('createContent', () => {
  it('空のオブジェクトを送り、キーのない title / body を null にそろえる', async () => {
    let requestBody: unknown
    server.use(
      http.post(`${API_BASE_URL}/content`, async ({ request }) => {
        requestBody = await request.json()
        // 実際のバックエンドは、送らなかった title / body のキーを返さないことがある
        return HttpResponse.json({ id: 3, ...timestamps }, { status: 201 })
      }),
    )

    const content = await createContent()

    expect(requestBody).toEqual({})
    expect(content).toMatchObject({ id: 3, title: null, body: null })
  })
})

describe('deleteContent', () => {
  it('204（ボディなし）なら成功する', async () => {
    server.use(
      http.delete(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 204 })),
    )

    await expect(deleteContent(1)).resolves.toBeUndefined()
  })

  it('500 でも、ページがすでに存在しなければ（別のタブで削除済みなど）削除済みとして成功にする', async () => {
    server.use(
      http.delete(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 500 })),
      http.get(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 200 })),
    )

    await expect(deleteContent(1)).resolves.toBeUndefined()
  })

  it('500 で、ページがまだ存在するなら ApiError にする', async () => {
    server.use(
      http.delete(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 500 })),
      http.get(`${API_BASE_URL}/content/1`, () =>
        HttpResponse.json({ id: 1, title: 'A', body: null, ...timestamps }),
      ),
    )

    await expect(deleteContent(1)).rejects.toBeInstanceOf(ApiError)
  })
})
