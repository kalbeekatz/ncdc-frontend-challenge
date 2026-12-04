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
    // TODO: ページ作成への導線を付け、0 件のときの表示を整える
    return <p>ページがありません</p>
  }
  return <Navigate to={`/pages/${first.id}`} replace />
}
