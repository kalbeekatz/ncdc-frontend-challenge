import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'

/** テスト用の QueryClient。テストごとに新しく作り、失敗時の再試行はしない */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
}

/** QueryClientProvider で包んで描画する（ルーターを使わない部品のテスト用） */
export function renderWithQueryClient(ui: ReactNode) {
  return render(<QueryClientProvider client={createTestQueryClient()}>{ui}</QueryClientProvider>)
}
