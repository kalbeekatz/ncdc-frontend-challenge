import { NavLink } from 'react-router'
import { css } from 'styled-system/css'
import deleteIcon from '@/assets/icons/delete.svg'
import { IconButton } from '@/components/ui/IconButton'
import { displayTitle } from '../displayTitle'
import type { Content } from '../schema'

type ContentMenuProps = {
  contents: Content[]
  isEditing: boolean
  onDelete: (id: number) => void
  /** このページの削除ボタンを押せなくする */
  deletingId: number | undefined
}

export function ContentMenu({ contents, isEditing, onDelete, deletingId }: ContentMenuProps) {
  return (
    <nav aria-label="ページ">
      <ul className={styles.list}>
        {contents.map((content) => (
          <li key={content.id} className={styles.item}>
            {/* 選択中の見た目は、NavLink が付ける aria-current="page" に合わせる */}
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
  // 削除ボタンを含む行全体の背景を変えるため、li で判定する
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
  // 行のどこを押しても選べるよう、リンクを行の高さいっぱいに広げる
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
