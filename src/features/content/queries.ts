import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ContentNotFoundError,
  type ContentUpdate,
  createContent,
  deleteContent,
  fetchContent,
  fetchContents,
  updateContent,
} from './api'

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

export function useUpdateContentMutation(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (update: ContentUpdate) => updateContent(id, update),
    onSuccess: async (content) => {
      // 詳細はレスポンスでそのまま更新し、一覧（サイドバーのタイトル）は再取得する
      queryClient.setQueryData(contentKeys.detail(id), content)
      await queryClient.invalidateQueries({ queryKey: contentKeys.list() })
    },
  })
}

export function useCreateContentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createContent,
    onSuccess: async (content) => {
      queryClient.setQueryData(contentKeys.detail(content.id), content)
      await queryClient.invalidateQueries({ queryKey: contentKeys.list() })
    },
  })
}

export function useDeleteContentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteContent,
    // 失敗しても一覧を取り直す（別のタブで削除済みだった場合などに、一覧を実際の状態にそろえるため）
    onSettled: async (_data, _error, id) => {
      queryClient.removeQueries({ queryKey: contentKeys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: contentKeys.list() })
    },
  })
}
