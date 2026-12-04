import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { ContentPage, ContentSidebar, HomePage } from '@/features/content'

// データの取得・更新は TanStack Query で行うため、loader / action は使わない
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
