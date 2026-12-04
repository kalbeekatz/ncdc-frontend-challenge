import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '@/lib/api/client'
import { renderRoutes } from '@/test/renderRoutes'
import { server } from '@/test/server'

type StoredContent = {
  id: number
  title: string | null
  body: string | null
  createdAt: string
  updatedAt: string
}

const timestamp = '2026-12-01T00:00:00.000Z'

describe('タイトル・本文の編集と保存', () => {
  let contents: StoredContent[]
  let putRequests: unknown[]

  beforeEach(() => {
    contents = [
      {
        id: 1,
        title: '最初のページ',
        body: '最初の本文です。十文字以上。',
        createdAt: timestamp,
        updatedAt: timestamp,
      },
    ]
    putRequests = []
    // 保存した内容が一覧・詳細に反映される、簡易的なバックエンドの模擬
    server.use(
      http.get(`${API_BASE_URL}/content`, () => HttpResponse.json(contents)),
      http.get(`${API_BASE_URL}/content/:id`, ({ params }) =>
        HttpResponse.json(contents.find((c) => c.id === Number(params.id))),
      ),
      http.put(`${API_BASE_URL}/content/:id`, async ({ params, request }) => {
        const update = (await request.json()) as Partial<StoredContent>
        putRequests.push(update)
        contents = contents.map((c) => (c.id === Number(params.id) ? { ...c, ...update } : c))
        return HttpResponse.json(contents.find((c) => c.id === Number(params.id)))
      }),
    )
  })

  it('タイトルを編集して保存すると、タイトルだけを送信し、メインとサイドバーの表示が更新される', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    // 表示中は読み取り専用で、Edit を押すと編集できるようになる
    const input = screen.getByRole('textbox', { name: 'タイトル' })
    expect(input).toHaveAttribute('readonly')
    const [titleEditButton] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEditButton!)
    expect(input).not.toHaveAttribute('readonly')
    expect(input).toHaveFocus()
    await user.clear(input)
    await user.type(input, '新しいタイトル')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByDisplayValue('新しいタイトル')).toBeInTheDocument()
    expect(putRequests).toEqual([{ title: '新しいタイトル' }])
    const sidebar = screen.getByRole('navigation', { name: 'ページ' })
    expect(await within(sidebar).findByRole('link', { name: '新しいタイトル' })).toBeInTheDocument()
  })

  it('本文が 10 文字未満のときはエラーを表示し、保存できない', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    const [, bodyEditButton] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(bodyEditButton!)
    const textarea = screen.getByRole('textbox', { name: '本文' })
    await user.clear(textarea)
    await user.type(textarea, '短い本文')

    expect(textarea).toHaveAccessibleDescription('本文は10文字以上で入力してください')
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(putRequests).toEqual([])
  })

  it('Cancel を押すと、入力内容を破棄して元の表示に戻る', async () => {
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    const [titleEditButton] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEditButton!)
    await user.type(screen.getByRole('textbox', { name: 'タイトル' }), '追記')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    const input = screen.getByRole('textbox', { name: 'タイトル' })
    expect(input).toHaveValue('最初のページ')
    expect(input).toHaveAttribute('readonly')
    expect(putRequests).toEqual([])
  })

  it('保存に失敗したときは、編集を続けたままエラーを表示する', async () => {
    server.use(
      http.put(`${API_BASE_URL}/content/:id`, () => new HttpResponse(null, { status: 500 })),
    )
    const user = userEvent.setup()
    renderRoutes('/pages/1')
    await screen.findByDisplayValue('最初のページ')

    const [titleEditButton] = screen.getAllByRole('button', { name: 'Edit' })
    await user.click(titleEditButton!)
    await user.type(screen.getByRole('textbox', { name: 'タイトル' }), '追記')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('保存できませんでした')
    expect(screen.getByRole('textbox', { name: 'タイトル' })).toHaveValue('最初のページ追記')
  })
})
