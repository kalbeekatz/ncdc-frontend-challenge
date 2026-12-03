import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // ローカルの API が相手なので、失敗時の再試行は 1 回に抑えてエラー表示を早める
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
