import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AppLayout } from './AppLayout'

describe('AppLayout', () => {
  it('サイドバー・メイン・フッターの骨組みに、渡された内容を表示する', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <AppLayout sidebarContent={<p>メニュー</p>} />,
          children: [{ index: true, element: <p>メインの内容</p> }],
        },
      ],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('complementary', { name: 'ページ一覧' })).toHaveTextContent('メニュー')
    expect(screen.getByText('ServiceName')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('メインの内容')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Copyright © 2021 Sample')
  })
})
