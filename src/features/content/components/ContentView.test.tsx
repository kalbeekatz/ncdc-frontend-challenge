import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '@/lib/api/client'
import { renderWithQueryClient } from '@/test/queryClient'
import { server } from '@/test/server'
import type { Content } from '../schema'
import { ContentView } from './ContentView'

// ContentView が InlineEditField と保存処理（mutation → PUT）を正しくつないでいるかを確かめる。
// 編集の流れそのもの（検証、Cancel など）は InlineEditField のテストで確かめる
const content: Content = {
  id: 1,
  title: '最初のページ',
  body: '最初の本文です。十文字以上。',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}

describe('ContentView', () => {
  let putRequests: unknown[]

  beforeEach(() => {
    putRequests = []
    server.use(
      http.put(`${API_BASE_URL}/content/1`, async ({ request }) => {
        const update = (await request.json()) as Partial<Content>
        putRequests.push(update)
        return HttpResponse.json({ ...content, ...update })
      }),
      // 保存後に一覧を再取得するため
      http.get(`${API_BASE_URL}/content`, () => HttpResponse.json([content])),
    )
  })

  it('タイトルを保存すると、タイトルだけを送信する', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ContentView content={content} />)

    const [titleEdit] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEdit!)
    await user.type(screen.getByRole('textbox', { name: 'タイトル' }), '（改）')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await screen.findAllByRole('button', { name: 'Edit' })
    expect(putRequests).toEqual([{ title: '最初のページ（改）' }])
  })

  it('本文を保存すると、本文だけを送信する', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ContentView content={content} />)

    const [, bodyEdit] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(bodyEdit!)
    await user.type(screen.getByRole('textbox', { name: '本文' }), '追記')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await screen.findAllByRole('button', { name: 'Edit' })
    expect(putRequests).toEqual([{ body: '最初の本文です。十文字以上。追記' }])
  })

  it('サーバーが保存に失敗したら、保存失敗のメッセージを表示する', async () => {
    server.use(http.put(`${API_BASE_URL}/content/1`, () => new HttpResponse(null, { status: 500 })))
    const user = userEvent.setup()
    renderWithQueryClient(<ContentView content={content} />)

    const [titleEdit] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEdit!)
    await user.type(screen.getByRole('textbox', { name: 'タイトル' }), '（改）')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('保存できませんでした')
  })
})
