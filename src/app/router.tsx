import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'

// React Router は Data Mode で使うが、使うのはルーティングと useBlocker だけ。
// データの取得・更新は TanStack Query が担当し、loader / action は使わない（docs/tech-selection.md §3-3）
export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <p>ページを選択してください</p> },
      { path: 'pages/:id', element: <p>ページ</p> },
    ],
  },
]

export const router = createBrowserRouter(routes)
