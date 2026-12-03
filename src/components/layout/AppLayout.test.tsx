import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/router'

describe('AppLayout', () => {
  it('サイドバー・メイン・フッターの骨組みと、ルートに応じた内容を表示する', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('complementary', { name: 'ページ一覧' })).toBeInTheDocument()
    expect(screen.getByText('ServiceName')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('ページを選択してください')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Copyright © 2021 Sample')
  })
})
