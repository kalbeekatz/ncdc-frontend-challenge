import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '@/lib/api/client'
import { renderWithQueryClient } from '@/test/queryClient'
import { server } from '@/test/server'
import { setupFakeContentApi, timestamps } from '../testing/fakeContentApi'
import { ContentSidebar } from './ContentSidebar'

function renderSidebar() {
  renderWithQueryClient(
    <MemoryRouter initialEntries={['/pages/1']}>
      <ContentSidebar />
    </MemoryRouter>,
  )
}

// 作成・削除のあとの画面の移動は、アプリ全体の結合テスト（src/app）で確かめる
describe('ContentSidebar', () => {
  beforeEach(() => {
    setupFakeContentApi([{ id: 1, title: '最初のページ', body: null, ...timestamps }])
  })

  it('Edit を押すとメニューの編集に入り、Done で戻る', async () => {
    const user = userEvent.setup()
    renderSidebar()
    await screen.findByRole('link', { name: '最初のページ' })
    expect(screen.queryByRole('button', { name: 'New page' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(screen.getByRole('button', { name: 'New page' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '「最初のページ」を削除' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Done' }))

    expect(screen.queryByRole('button', { name: 'New page' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })

  it('作成に失敗したら、エラーを表示する', async () => {
    server.use(http.post(`${API_BASE_URL}/content`, () => new HttpResponse(null, { status: 500 })))
    const user = userEvent.setup()
    renderSidebar()
    await screen.findByRole('link', { name: '最初のページ' })

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('button', { name: 'New page' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('ページを作成できませんでした')
  })

  it('削除に失敗したら、エラーを表示する', async () => {
    server.use(
      http.delete(`${API_BASE_URL}/content/:id`, () => new HttpResponse(null, { status: 500 })),
    )
    const user = userEvent.setup()
    renderSidebar()
    await screen.findByRole('link', { name: '最初のページ' })

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('button', { name: '「最初のページ」を削除' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('ページを削除できませんでした')
  })

  it('削除と一覧の再取得がどちらも失敗しても、取得済みの一覧を表示し続ける', async () => {
    const user = userEvent.setup()
    renderSidebar()
    await screen.findByRole('link', { name: '最初のページ' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    // サーバーが落ちた状態
    server.use(http.all('*', () => HttpResponse.error()))

    await user.click(screen.getByRole('button', { name: '「最初のページ」を削除' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('ページを削除できませんでした')
    expect(screen.getByRole('link', { name: '最初のページ' })).toBeInTheDocument()
  })

  it('メニューの編集を終えると、作成・削除のエラー表示を消す', async () => {
    server.use(http.delete(`${API_BASE_URL}/content/:id`, () => HttpResponse.error()))
    const user = userEvent.setup()
    renderSidebar()
    await screen.findByRole('link', { name: '最初のページ' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('button', { name: '「最初のページ」を削除' }))
    await screen.findByRole('alert')

    await user.click(screen.getByRole('button', { name: 'Done' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
