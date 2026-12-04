import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { setupFakeContentApi, timestamps } from '@/features/content/testing/fakeContentApi'
import { renderRoutes } from '@/app/testing/renderRoutes'

// URL とページの表示・選択の対応を確かめる
describe('ページの表示と選択', () => {
  beforeEach(() => {
    setupFakeContentApi([
      { id: 1, title: '最初のページ', body: '最初の本文です。', ...timestamps },
      { id: 2, title: '二番目のページ', body: '二番目の本文です。', ...timestamps },
    ])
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
})
