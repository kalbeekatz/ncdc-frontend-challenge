import { useEffect, useId, useRef, useState } from 'react'
import { css, cx } from 'styled-system/css'
import cancelIcon from '@/assets/icons/cancel.svg'
import editIcon from '@/assets/icons/edit.svg'
import saveIcon from '@/assets/icons/save.svg'
import { Button } from '@/components/ui/Button'
import type { ContentUpdate } from '../api'
import { displayTitle } from '../displayTitle'
import { bodyInputSchema, titleInputSchema } from '../inputSchema'
import { useUpdateContentMutation } from '../queries'

type Field = 'title' | 'body'

const fieldConfig = {
  title: { label: 'タイトル', schema: titleInputSchema },
  body: { label: '本文', schema: bodyInputSchema },
} as const

type EditableFieldProps = {
  contentId: number
  field: Field
  /** サーバーにある現在の値 */
  value: string | null
}

/**
 * タイトルまたは本文を表示し、Edit で編集、Save で保存、Cancel で破棄する（docs/design-spec.md §7）。
 * タイトルと本文はそれぞれ独立して編集・保存する。
 */
export function EditableField({ contentId, field, value }: EditableFieldProps) {
  const { label, schema } = fieldConfig[field]
  // 編集中の入力値。null は「編集していない」を表す（編集中かどうかを別の状態で持たない）
  const [draft, setDraft] = useState<string | null>(null)
  const isEditing = draft !== null
  const mutation = useUpdateContentMutation(contentId)

  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const errorId = useId()

  // 編集を始めたら入力欄にフォーカスを移す
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
    }
  }, [isEditing])

  const validation = isEditing ? schema.safeParse(draft) : null
  const errorMessage = validation?.success === false ? validation.error.issues[0]?.message : null

  const startEditing = () => {
    mutation.reset()
    setDraft(value ?? '')
  }
  const cancelEditing = () => setDraft(null)

  const save = () => {
    // 表示とは別に、送信の直前にも検証する
    const result = schema.safeParse(draft)
    if (!result.success) return
    // 変更がなければ送信しない
    if (result.data === (value ?? '')) {
      cancelEditing()
      return
    }
    const update: ContentUpdate = field === 'title' ? { title: result.data } : { body: result.data }
    mutation.mutate(update, { onSuccess: cancelEditing })
  }

  return (
    <div className={cx(styles.row, field === 'body' && styles.bodyRow)}>
      <div className={styles.fieldArea}>
        {isEditing ? (
          <>
            {field === 'title' ? (
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-label={label}
                aria-invalid={errorMessage !== null}
                aria-describedby={errorMessage ? errorId : undefined}
                className={cx(styles.titleBox, styles.editing)}
              />
            ) : (
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-label={label}
                aria-invalid={errorMessage !== null}
                aria-describedby={errorMessage ? errorId : undefined}
                className={cx(styles.bodyBox, styles.editing, styles.textarea)}
              />
            )}
            {errorMessage && (
              <p id={errorId} className={styles.error}>
                {errorMessage}
              </p>
            )}
            {mutation.isError && (
              <p role="alert" className={styles.error}>
                保存できませんでした。時間をおいて再度お試しください
              </p>
            )}
          </>
        ) : field === 'title' ? (
          <h1 className={cx(styles.titleBox, styles.titleText)}>{displayTitle(value)}</h1>
        ) : (
          <div className={cx(styles.bodyBox, styles.bodyText)}>{value}</div>
        )}
      </div>

      <div className={styles.actions}>
        {isEditing ? (
          <>
            <Button
              visual="normal"
              size="compact"
              icon={cancelIcon}
              label="Cancel"
              onClick={cancelEditing}
              disabled={mutation.isPending}
            />
            <Button
              visual="primary"
              size="compact"
              icon={saveIcon}
              label="Save"
              onClick={save}
              disabled={errorMessage !== null || mutation.isPending}
            />
          </>
        ) : (
          <Button
            visual="primary"
            size="wide"
            icon={editIcon}
            label="Edit"
            onClick={startEditing}
          />
        )}
      </div>
    </div>
  )
}

const styles = {
  row: css({
    display: 'flex',
    gap: '20',
  }),
  // TODO: デザインでは本文の編集中、本文カードとメインペインが画面下端まで伸び、フッターが消える（docs/design-spec.md §7）
  bodyRow: css({
    flex: '1',
    minHeight: '0',
  }),
  fieldArea: css({
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minWidth: '0',
  }),
  actions: css({
    display: 'flex',
    gap: '10',
    width: 'buttonLabeled',
    flexShrink: '0',
  }),
  // 表示時も透明な枠を確保し、編集に切り替えても位置がずれないようにする（docs/design-spec.md §7）
  titleBox: css({
    width: 'full',
    height: 'button',
    paddingLeft: '30',
    paddingRight: '30',
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 'md',
    fontSize: 'title',
    fontWeight: 'bold',
    lineHeight: 'title',
  }),
  titleText: css({
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  }),
  bodyBox: css({
    flex: '1',
    minHeight: '0',
    width: 'full',
    paddingTop: '26',
    paddingBottom: '26',
    paddingLeft: '30',
    paddingRight: '30',
    backgroundColor: 'bg.surface',
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 'md',
    fontSize: 'body',
    lineHeight: 'body',
  }),
  bodyText: css({
    overflowY: 'auto',
    // 本文の改行をそのまま表示する（docs/backend-spec.md §10 #12）
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  }),
  textarea: css({
    resize: 'none',
  }),
  editing: css({
    backgroundColor: 'bg.surface',
    borderColor: 'border.input',
    caretColor: 'border.input',
    color: 'text.default',
    _focusVisible: {
      outlineWidth: 'thick',
      outlineStyle: 'solid',
      outlineColor: 'border.focus',
      outlineOffset: '2',
    },
  }),
  error: css({
    paddingTop: '10',
    paddingLeft: '10',
    fontSize: 'caption',
    color: 'text.error',
  }),
}
