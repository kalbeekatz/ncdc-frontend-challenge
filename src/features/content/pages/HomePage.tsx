import { Navigate } from 'react-router'
import { useContentsQuery } from '../queries'

/** / のページ。一覧の先頭のページへ移動する。ページがなければ案内を表示する */
export function HomePage() {
  const { data: contents } = useContentsQuery()

  // 読み込み中・エラーの表示はサイドバーの一覧が担当する
  // TODO: 読み込み中は何も表示していない。状態表示を整えるときに見直す
  if (!contents) {
    return null
  }
  const first = contents[0]
  if (!first) {
    return <p>ページがありません。サイドバーの Edit から New page を押すと作成できます</p>
  }
  return <Navigate to={`/pages/${first.id}`} replace />
}
