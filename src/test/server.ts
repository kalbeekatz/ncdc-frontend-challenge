import { setupServer } from 'msw/node'

// テスト用の模擬 API。ハンドラーは各テストで server.use() により指定する
export const server = setupServer()
