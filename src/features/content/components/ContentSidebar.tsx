import { useState } from 'react'
import { useMatch, useNavigate } from 'react-router'
import { css } from 'styled-system/css'
import doneIcon from '@/assets/icons/done.svg'
import editIcon from '@/assets/icons/edit.svg'
import plusIcon from '@/assets/icons/plus.svg'
import { Button } from '@/components/ui/Button'
import { useContentsQuery, useCreateContentMutation, useDeleteContentMutation } from '../queries'
import { ContentMenu } from './ContentMenu'

/**
 * サイドバーの中身：ページ一覧と、下部のボタン領域。
 * 通常は Edit だけを表示し、Edit を押すとメニューの編集（各行の削除、New page での作成）ができる（デザイン 01 / 02）
 */
export function ContentSidebar() {
  const [isEditing, setIsEditing] = useState(false)
  const { data: contents, isPending } = useContentsQuery()
  const createMutation = useCreateContentMutation()
  const deleteMutation = useDeleteContentMutation()
  const navigate = useNavigate()
  // サイドバーは /pages/:id の外側（親のレイアウト）にあるので、表示中のページの ID は URL から読む
  const currentId = useMatch('/pages/:id')?.params.id

  // 前回の作成・削除のエラー表示を残さない
  const toggleEditing = (editing: boolean) => {
    createMutation.reset()
    deleteMutation.reset()
    setIsEditing(editing)
  }

  const createPage = () => {
    createMutation.mutate(undefined, {
      // 作成したページを開く
      onSuccess: (content) => navigate(`/pages/${content.id}`),
    })
  }

  const deletePage = (id: number) => {
    deleteMutation.mutate(id, {
      // 表示中のページを削除したら、先頭のページへ移る（/ が一覧の先頭へ移動させる）
      onSuccess: () => {
        if (currentId === String(id)) {
          navigate('/', { replace: true })
        }
      },
    })
  }

  return (
    <div className={styles.root}>
      <div className={styles.body}>
        {/* TODO: 読み込み中・エラー・0 件の表示は文言だけの最低限のもの。見た目を整える */}
        {/* 再取得に失敗しても、取得済みの一覧があれば表示し続ける */}
        {isPending ? (
          <p className={styles.message}>読み込み中…</p>
        ) : !contents ? (
          <p role="alert" className={styles.message}>
            ページ一覧を取得できませんでした
          </p>
        ) : contents.length === 0 ? (
          <p className={styles.message}>ページがありません</p>
        ) : (
          <ContentMenu
            contents={contents}
            isEditing={isEditing}
            onDelete={deletePage}
            deletingId={deleteMutation.isPending ? deleteMutation.variables : undefined}
          />
        )}
        {createMutation.isError && (
          <p role="alert" className={styles.message}>
            ページを作成できませんでした
          </p>
        )}
        {deleteMutation.isError && (
          <p role="alert" className={styles.message}>
            ページを削除できませんでした
          </p>
        )}
      </div>

      <div className={styles.footer}>
        {isEditing ? (
          <>
            <Button
              visual="secondary"
              icon={plusIcon}
              label="New page"
              onClick={createPage}
              disabled={createMutation.isPending}
            />
            <Button
              visual="primary"
              icon={doneIcon}
              label="Done"
              onClick={() => toggleEditing(false)}
            />
          </>
        ) : (
          <Button
            visual="primary"
            icon={editIcon}
            label="Edit"
            onClick={() => toggleEditing(true)}
            className={styles.alignEnd}
          />
        )}
      </div>
    </div>
  )
}

const styles = {
  root: css({
    display: 'flex',
    flexDirection: 'column',
    height: 'full',
  }),
  body: css({
    flex: '1',
    minHeight: '0',
    overflowY: 'auto',
    paddingLeft: '40',
  }),
  message: css({
    paddingTop: '10',
    paddingLeft: '10',
    paddingRight: '10',
  }),
  // 下部のボタン領域（280×60）。New page は左（x=40）、Edit / Done は右（右余白 10）（docs/design-spec.md §2）
  footer: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: '0',
    height: 'footer',
    paddingLeft: '40',
    paddingRight: '10',
    backgroundColor: 'bg.canvas',
  }),
  alignEnd: css({
    marginLeft: 'auto',
  }),
}
