import { NavLink } from 'react-router'
import { css } from 'styled-system/css'
import deleteIcon from '@/assets/icons/delete.svg'
import { IconButton } from '@/components/ui/IconButton'
import { displayTitle } from '../displayTitle'
import type { Content } from '../schema'

type ContentMenuProps = {
  contents: Content[]
  /** メニューの編集中は、各行に削除ボタンを表示する（デザイン 02_menu_edit） */
  isEditing: boolean
  onDelete: (id: number) => void
  /** 削除中のページの ID。そのページの削除ボタンを押せなくする */
  deletingId: number | undefined
}

/** サイドバーのページ一覧。選択中のページは URL（/pages/:id）で決まる */
export function ContentMenu({ contents, isEditing, onDelete, deletingId }: ContentMenuProps) {
  return (
    <nav aria-label="ページ">
      <ul className={styles.list}>
        {contents.map((content) => (
          <li key={content.id} className={styles.item}>
            {/* NavLink は現在の URL と一致すると aria-current="page" を付ける。選択中の見た目はそれに合わせる */}
            <NavLink to={`/pages/${content.id}`} className={styles.link}>
              <span className={styles.linkText}>{displayTitle(content.title)}</span>
            </NavLink>
            {isEditing && (
              <IconButton
                icon={deleteIcon}
                label={`「${displayTitle(content.title)}」を削除`}
                onClick={() => onDelete(content.id)}
                disabled={deletingId === content.id}
              />
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

const styles = {
  list: css({
    listStyle: 'none',
  }),
  // 選択中の行は、削除ボタンを含む行全体の背景を変える
  item: css({
    display: 'flex',
    alignItems: 'center',
    gap: '10',
    height: 'menuItem',
    paddingLeft: '10',
    paddingRight: '10',
    borderRadius: 'sm',
    '&:has([aria-current=page])': {
      backgroundColor: 'bg.selected',
    },
  }),
  // リンクは行の高さいっぱいに広げ、行のどこを押しても選べるようにする
  link: css({
    flex: '1',
    minWidth: '0',
    alignSelf: 'stretch',
    display: 'flex',
    alignItems: 'center',
    color: 'text.default',
    textDecoration: 'none',
    _currentPage: {
      color: 'text.selected',
    },
    _focusVisible: {
      outlineWidth: 'thick',
      outlineStyle: 'solid',
      outlineColor: 'border.focus',
      outlineOffset: '2',
    },
  }),
  linkText: css({
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  }),
}
