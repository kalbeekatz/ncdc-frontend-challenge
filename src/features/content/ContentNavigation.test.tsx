import { screen, within } from '@testing-library/react'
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
type StoredContent = {
  id: number
  title: string | null
  body: string | null
  createdAt: string
  updatedAt: string
}

// ルートごと描画する結合テスト。ルーティングと、部品をまたぐ動き（キャッシュを通じた表示の同期）を確かめる
describe('ページの表示・選択と、保存結果の反映', () => {
  // 保存した内容が一覧・詳細に反映される、簡易的なバックエンドの模擬
  let contents: StoredContent[]

  beforeEach(() => {
    contents = [
      { id: 1, title: '最初のページ', body: '最初の本文です。', ...timestamps },
      { id: 2, title: '二番目のページ', body: '二番目の本文です。', ...timestamps },
    ]
    server.use(
      http.put(`${API_BASE_URL}/content/:id`, async ({ params, request }) => {
        const update = (await request.json()) as Partial<StoredContent>
        contents = contents.map((c) => (c.id === Number(params.id) ? { ...c, ...update } : c))
        return HttpResponse.json(contents.find((c) => c.id === Number(params.id)))
      }),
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

    expect(await screen.findByDisplayValue('最初のページ')).toBeInTheDocument()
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

    expect(await screen.findByDisplayValue('二番目のページ')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: '本文' })).toHaveValue('二番目の本文です。')
    expect(screen.getByRole('link', { name: '二番目のページ' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('存在しない ID の URL では「見つかりません」と表示する', async () => {
    renderRoutes('/pages/999')

    expect(await screen.findByRole('alert')).toHaveTextContent('ページが見つかりません')
  })

  it('タイトルを保存すると、メインとサイドバーの両方の表示が更新される', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    const [titleEdit] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEdit!)
    const input = screen.getByRole('textbox', { name: 'タイトル' })
    await user.clear(input)
    await user.type(input, '新しいタイトル')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByDisplayValue('新しいタイトル')).toBeInTheDocument()
    const sidebar = screen.getByRole('navigation', { name: 'ページ' })
    expect(await within(sidebar).findByRole('link', { name: '新しいタイトル' })).toBeInTheDocument()
  })
})
