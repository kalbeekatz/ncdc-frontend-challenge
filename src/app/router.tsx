import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { ContentPage, ContentSidebar, HomePage } from '@/features/content'

// React Router は Data Mode で使うが、使うのはルーティングと useBlocker だけ。
// データの取得・更新は TanStack Query が担当し、loader / action は使わない（docs/tech-selection.md §3-3）
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout sidebarContent={<ContentSidebar />} />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'pages/:id', element: <ContentPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
