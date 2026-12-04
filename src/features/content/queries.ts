import { useQuery } from '@tanstack/react-query'
import { ContentNotFoundError, fetchContent, fetchContents } from './api'

/** queryKey はこの 1 か所で定義する（docs/tech-selection.md §3-4） */
export const contentKeys = {
  all: ['contents'] as const,
  list: () => [...contentKeys.all, 'list'] as const,
  detail: (id: number) => [...contentKeys.all, 'detail', id] as const,
}

export function useContentsQuery() {
  return useQuery({
    queryKey: contentKeys.list(),
    queryFn: fetchContents,
  })
}

export function useContentQuery(id: number) {
  return useQuery({
    queryKey: contentKeys.detail(id),
    queryFn: () => fetchContent(id),
    // 「見つからない」は再試行しても結果が変わらないので、すぐにエラーとして表示する
    retry: (failureCount, error) => !(error instanceof ContentNotFoundError) && failureCount < 1,
  })
}
