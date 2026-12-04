import { NavLink } from 'react-router'
import { css } from 'styled-system/css'
import { useContentsQuery } from '../queries'
import { displayTitle } from '../displayTitle'

/** サイドバーのページ一覧。選択中のページは URL（/pages/:id）で決まる */
export function ContentMenu() {
  const { data: contents, isPending, isError } = useContentsQuery()

  // TODO: 読み込み中・エラー・0 件の表示は文言だけの最低限のもの。見た目を整える
  if (isPending) {
    return <p className={styles.message}>読み込み中…</p>
  }
  if (isError) {
    return (
      <p role="alert" className={styles.message}>
        ページ一覧を取得できませんでした
      </p>
    )
  }
  if (contents.length === 0) {
    return <p className={styles.message}>ページがありません</p>
  }

  return (
    <nav aria-label="ページ">
      <ul className={styles.list}>
        {contents.map((content) => (
          <li key={content.id}>
            {/* NavLink は現在の URL と一致すると aria-current="page" を付ける。選択中の見た目はそれに合わせる */}
            <NavLink to={`/pages/${content.id}`} className={styles.link}>
              {displayTitle(content.title)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const styles = {
  list: css({
    listStyle: 'none',
    paddingRight: '0',
  }),
  link: css({
    display: 'flex',
    alignItems: 'center',
    height: 'menuItem',
    paddingLeft: '10',
    paddingRight: '10',
    borderRadius: 'sm',
    color: 'text.default',
    textDecoration: 'none',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    _currentPage: {
      backgroundColor: 'bg.selected',
      color: 'text.selected',
    },
    _focusVisible: {
      outlineWidth: 'thick',
      outlineStyle: 'solid',
      outlineColor: 'border.focus',
      outlineOffset: '-2',
    },
  }),
  message: css({
    paddingTop: '10',
    paddingLeft: '10',
  }),
}
