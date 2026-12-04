import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { setupFakeContentApi, timestamps } from '@/features/content/testing/fakeContentApi'
import { renderRoutes } from '@/app/testing/renderRoutes'

// 保存の結果が、キャッシュを通じて別の部品（サイドバー）にも反映されることを確かめる
describe('保存結果の反映', () => {
  beforeEach(() => {
    setupFakeContentApi([{ id: 1, title: '最初のページ', body: '最初の本文です。', ...timestamps }])
  })

  it('タイトルを保存すると、メインとサイドバーの両方の表示が更新される', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    // サイドバーにも Edit ボタンがあるので、メインの中から探す
    const [titleEdit] = within(screen.getByRole('main')).getAllByRole('button', { name: 'Edit' })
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
