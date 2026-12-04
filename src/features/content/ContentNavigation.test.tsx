import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '@/lib/api/client'
import { renderRoutes } from '@/test/renderRoutes'
import { server } from '@/test/server'

const timestamps = {
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}
const contents = [
  { id: 1, title: '最初のページ', body: '最初の本文です。', ...timestamps },
  { id: 2, title: '二番目のページ', body: '二番目の本文です。', ...timestamps },
]

describe('ページ一覧の表示と選択', () => {
  beforeEach(() => {
    server.use(
      http.get(`${API_BASE_URL}/content`, () => HttpResponse.json(contents)),
      http.get(`${API_BASE_URL}/content/:id`, ({ params }) => {
        const content = contents.find((c) => c.id === Number(params.id))
        // 実際のバックエンドと同じく、存在しない ID には 200 と空のボディを返す
        return content ? HttpResponse.json(content) : new HttpResponse(null, { status: 200 })
      }),
    )
  })

  it('/ を開くと先頭のページへ移動し、サイドバーで選択状態になる', async () => {
    const { router } = renderRoutes('/')

    expect(await screen.findByRole('heading', { name: '最初のページ' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/pages/1')
    expect(screen.getByRole('link', { name: '最初のページ' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('サイドバーで別のページを選ぶと、そのページを表示する', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')

    await user.click(await screen.findByRole('link', { name: '二番目のページ' }))

    expect(await screen.findByRole('heading', { name: '二番目のページ' })).toBeInTheDocument()
    expect(screen.getByText('二番目の本文です。')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '二番目のページ' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('存在しない ID の URL では「見つかりません」と表示する', async () => {
    renderRoutes('/pages/999')

    expect(await screen.findByRole('alert')).toHaveTextContent('ページが見つかりません')
  })
})
