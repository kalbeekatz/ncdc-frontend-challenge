import { useParams } from 'react-router'
import { ContentNotFoundError } from '../api'
import { ContentView } from '../components/ContentView'
import { useContentQuery } from '../queries'

/** /pages/:id のページ。URL の ID からページを取得して表示する */
export function ContentPage() {
  const { id } = useParams()
  const contentId = Number(id)

  if (!Number.isInteger(contentId)) {
    return <p role="alert">ページが見つかりません</p>
  }
  return <ContentPageById key={contentId} id={contentId} />
}

function ContentPageById({ id }: { id: number }) {
  const { data: content, isPending, isError, error } = useContentQuery(id)

  // TODO: 読み込み中・エラーの表示は文言だけの最低限のもの。見た目を整え、「見つかりません」の表示を共通化する
  if (isPending) {
    return <p>読み込み中…</p>
  }
  if (isError) {
    return (
      <p role="alert">
        {error instanceof ContentNotFoundError
          ? 'ページが見つかりません'
          : 'ページを取得できませんでした'}
      </p>
    )
  }
  return <ContentView content={content} />
}
