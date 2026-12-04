import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { setupFakeContentApi, timestamps } from '@/features/content/testing/fakeContentApi'
import { renderRoutes } from '@/app/testing/renderRoutes'
import { API_BASE_URL } from '@/lib/api/client'
import { server } from '@/test/server'

const sidebar = () => within(screen.getByRole('complementary', { name: 'ページ一覧' }))

async function waitForLinkRemoved(name: string) {
  await expect.poll(() => sidebar().queryByRole('link', { name })).toBeNull()
}

// 作成・削除のあとの画面の移動（ルーティングをまたぐ動き）を確かめる
describe('ページの作成・削除と画面の移動', () => {
  beforeEach(() => {
    setupFakeContentApi([
      { id: 1, title: '最初のページ', body: '最初の本文です。', ...timestamps },
      { id: 2, title: '二番目のページ', body: '二番目の本文です。', ...timestamps },
    ])
  })

  it('New page を押すと、タイトルが空のページを作成して開き、「無題」と表示する', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes('/pages/1')
    await sidebar().findByRole('link', { name: '最初のページ' })

    await user.click(sidebar().getByRole('button', { name: 'Edit' }))
    await user.click(sidebar().getByRole('button', { name: 'New page' }))

    expect(await sidebar().findByRole('link', { name: '無題' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(router.state.location.pathname).toBe('/pages/3')
    expect(screen.getByRole('textbox', { name: 'タイトル' })).toHaveAttribute('placeholder', '無題')
  })

  it('表示中のページを削除すると、一覧から消え、先頭のページへ移る', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes('/pages/1')
    await sidebar().findByRole('link', { name: '最初のページ' })

    await user.click(sidebar().getByRole('button', { name: 'Edit' }))
    await user.click(sidebar().getByRole('button', { name: '「最初のページ」を削除' }))

    expect(await screen.findByDisplayValue('二番目のページ')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/pages/2')
    expect(sidebar().queryByRole('link', { name: '最初のページ' })).not.toBeInTheDocument()
  })

  it('表示中でないページを削除しても、表示中のページはそのまま', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes('/pages/1')
    await sidebar().findByRole('link', { name: '二番目のページ' })

    await user.click(sidebar().getByRole('button', { name: 'Edit' }))
    await user.click(sidebar().getByRole('button', { name: '「二番目のページ」を削除' }))

    await waitForLinkRemoved('二番目のページ')
    expect(router.state.location.pathname).toBe('/pages/1')
    expect(screen.getByDisplayValue('最初のページ')).toBeInTheDocument()
  })

  it('別のタブで削除済みの表示中のページを削除すると、エラーにせず先頭のページへ移る', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes('/pages/1')
    await sidebar().findByRole('link', { name: '最初のページ' })
    await user.click(sidebar().getByRole('button', { name: 'Edit' }))
    // 別のタブで ID 1 が削除された状態（バックエンドは削除済みの ID の削除に 500 を返す）
    server.use(
      http.get(`${API_BASE_URL}/content`, () =>
        HttpResponse.json([{ id: 2, title: '二番目のページ', body: null, ...timestamps }]),
      ),
      http.get(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 200 })),
      http.delete(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 500 })),
    )

    await user.click(sidebar().getByRole('button', { name: '「最初のページ」を削除' }))

    expect(await screen.findByDisplayValue('二番目のページ')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/pages/2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
