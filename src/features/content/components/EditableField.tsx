import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react'
import { css, cx } from 'styled-system/css'
import cancelIcon from '@/assets/icons/cancel.svg'
import editIcon from '@/assets/icons/edit.svg'
import saveIcon from '@/assets/icons/save.svg'
import { Button } from '@/components/ui/Button'
import type { ContentUpdate } from '../api'
import { UNTITLED_LABEL } from '../displayTitle'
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
 * 表示中も入力欄（読み取り専用）のまま表示し、要素を差し替えない。切り替えても位置・スクロール・カーソルが保たれる
 */
export function EditableField({ contentId, field, value }: EditableFieldProps) {
  const { label, schema } = fieldConfig[field]
  // 編集中の入力値。null は「編集していない」を表す（編集中かどうかを別の状態で持たない）
  const [draft, setDraft] = useState<string | null>(null)
  const isEditing = draft !== null
  const mutation = useUpdateContentMutation(contentId)

  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const errorId = useId()

  // 編集を始めたら入力欄にフォーカスを移す。本文のスクロール位置は動かさない
  useEffect(() => {
    const element = inputRef.current
    if (!isEditing || !element) return
    element.focus({ preventScroll: true })
    // タイトルはカーソルを末尾に置く（本文は表示中にクリックした位置などをそのまま使う）
    if (field === 'title') {
      element.setSelectionRange(element.value.length, element.value.length)
    }
  }, [isEditing, field])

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

  const inputProps = {
    ref: inputRef,
    value: draft ?? value ?? '',
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDraft(event.target.value),
    readOnly: !isEditing,
    // 表示中は Tab で止まらないようにする（編集は Edit ボタンから始める）
    tabIndex: isEditing ? undefined : -1,
    'aria-label': label,
    'aria-invalid': errorMessage !== null,
    'aria-describedby': errorMessage ? errorId : undefined,
  }

  return (
    <div className={cx(styles.row, field === 'body' && styles.bodyRow)}>
      <div className={styles.fieldArea}>
        {field === 'title' ? (
          <input
            {...inputProps}
            placeholder={isEditing ? undefined : UNTITLED_LABEL}
            className={cx(styles.titleBox, isEditing ? styles.editing : styles.titleView)}
          />
        ) : (
          <textarea
            {...inputProps}
            className={cx(styles.bodyBox, isEditing ? styles.editing : styles.viewing)}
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
  // 表示中も 1px の枠（透明）を確保し、編集で枠の色が付いても位置がずれないようにする（docs/design-spec.md §7）。
  // 枠の色は viewing / titleView / editing のどれか 1 つだけが指定する（cx で同じプロパティを重ねると、CSS の並び順で勝敗が決まるため）
  titleBox: css({
    width: 'full',
    height: 'button',
    paddingLeft: '30',
    paddingRight: '30',
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderRadius: 'md',
    fontSize: 'title',
    fontWeight: 'bold',
    lineHeight: 'title',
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
    borderRadius: 'md',
    fontSize: 'body',
    lineHeight: 'body',
    resize: 'none',
    overflowWrap: 'anywhere',
  }),
  // 表示中：枠を透明にし、フォーカスの枠も出さず、通常のテキストのように見せる
  viewing: css({
    borderColor: 'transparent',
    color: 'text.default',
    _focus: { outlineStyle: 'none' },
  }),
  titleView: css({
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: 'text.default',
    textOverflow: 'ellipsis',
    _focus: { outlineStyle: 'none' },
  }),
  // 編集中：デザインどおり 1px の青い枠と青いカーソルで示す（docs/design-spec.md §7）。
  // テキスト入力欄はマウスでのフォーカスでも :focus-visible になるため、ブラウザ既定の輪郭線は消す
  editing: css({
    backgroundColor: 'bg.surface',
    borderColor: 'border.input',
    caretColor: 'border.input',
    color: 'text.default',
    _focus: { outlineStyle: 'none' },
  }),
  error: css({
    paddingTop: '10',
    paddingLeft: '10',
    fontSize: 'caption',
    color: 'text.error',
  }),
}
