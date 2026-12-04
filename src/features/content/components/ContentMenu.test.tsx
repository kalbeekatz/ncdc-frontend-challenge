import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { timestamps } from '../testing/fakeContentApi'
import { ContentMenu } from './ContentMenu'

const contents = [
  { id: 1, title: '最初のページ', body: null, ...timestamps },
  { id: 2, title: null, body: null, ...timestamps },
]

function renderMenu(props: Partial<ComponentProps<typeof ContentMenu>> = {}) {
  const onDelete = vi.fn<(id: number) => void>()
  render(
    <MemoryRouter initialEntries={['/pages/1']}>
      <ContentMenu
        contents={contents}
        isEditing={false}
        onDelete={onDelete}
        deletingId={undefined}
        {...props}
      />
    </MemoryRouter>,
  )
  return { onDelete }
}

describe('ContentMenu', () => {
  it('ページへのリンクを並べ、表示中のページに印を付け、タイトルがないページは「無題」と表示する', () => {
    renderMenu()

    expect(screen.getByRole('link', { name: '最初のページ' })).toHaveAttribute('href', '/pages/1')
    expect(screen.getByRole('link', { name: '最初のページ' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: '無題' })).not.toHaveAttribute('aria-current')
  })

  it('編集中でなければ、削除ボタンを表示しない', () => {
    renderMenu()

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('編集中は各行に削除ボタンを表示し、押すとそのページの ID で削除処理を呼ぶ', async () => {
    const user = userEvent.setup()
    const { onDelete } = renderMenu({ isEditing: true })

    await user.click(screen.getByRole('button', { name: '「無題」を削除' }))

    expect(screen.getByRole('button', { name: '「最初のページ」を削除' })).toBeEnabled()
    expect(onDelete).toHaveBeenCalledWith(2)
  })

  it('削除中のページの削除ボタンだけを押せなくする', () => {
    renderMenu({ isEditing: true, deletingId: 1 })

    expect(screen.getByRole('button', { name: '「最初のページ」を削除' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '「無題」を削除' })).toBeEnabled()
  })
})
