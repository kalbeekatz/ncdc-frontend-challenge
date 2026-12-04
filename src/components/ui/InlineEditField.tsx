import { type ChangeEvent, type ReactNode, type RefObject, useId, useRef, useState } from 'react'
import { css, cx } from 'styled-system/css'
import type { z } from 'zod'
import cancelIcon from '@/assets/icons/cancel.svg'
import editIcon from '@/assets/icons/edit.svg'
import saveIcon from '@/assets/icons/save.svg'
import { Button } from './Button'

/** renderInput に渡す props。入力欄の要素と見た目は呼ぶ側が決める */
export type InlineEditInputProps = {
  ref: RefObject<(HTMLInputElement & HTMLTextAreaElement) | null>
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  /** 表示中は true。呼ぶ側は編集中かどうかの判定にも使える */
  readOnly: boolean
  /** 表示中は Tab で止めない（編集は Edit ボタンから始める） */
  tabIndex: number | undefined
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  /** 枠の色など。呼ぶ側は cx で合わせ、同じ CSS プロパティを指定しないこと */
  className: string
}

type InlineEditFieldProps = {
  /** サーバーにある現在の値 */
  value: string | null
  schema: z.ZodType<string>
  /** 解決したら表示に戻り、失敗したら編集を続ける */
  onSave: (value: string) => Promise<unknown>
  isSaving: boolean
  saveFailed: boolean
  /** 前回の保存エラーを消す、など */
  onEditStart?: () => void
  /** 表示中も編集中も同じ要素を描画する（切り替えで位置・スクロールが変わらないように） */
  renderInput: (props: InlineEditInputProps) => ReactNode
  /** 外側の配置用 */
  className?: string
}

/** 編集の流れ（状態・検証・エラー表示・ボタン）だけを持つ。何をどう保存するかは呼ぶ側が決める */
export function InlineEditField({
  value,
  schema,
  onSave,
  isSaving,
  saveFailed,
  onEditStart,
  renderInput,
  className,
}: InlineEditFieldProps) {
  // null は「編集していない」。編集中かどうかを別の状態で持たない
  const [draft, setDraft] = useState<string | null>(null)
  const isEditing = draft !== null
  const inputRef = useRef<(HTMLInputElement & HTMLTextAreaElement) | null>(null)
  const errorId = useId()

  const validation = isEditing ? schema.safeParse(draft) : null
  const errorMessage = validation?.success === false ? validation.error.issues[0]?.message : null

  const startEditing = () => {
    onEditStart?.()
    setDraft(value ?? '')
    // Edit ボタンが消えるので、フォーカスの行き場をなくさないよう入力欄へ移す
    inputRef.current?.focus({ preventScroll: true })
  }
  const cancelEditing = () => setDraft(null)

  const save = async () => {
    const result = schema.safeParse(draft)
    if (!result.success) return
    if (result.data === (value ?? '')) {
      cancelEditing()
      return
    }
    try {
      await onSave(result.data)
      cancelEditing()
    } catch {
      // 失敗は saveFailed で表示し、入力内容を残して編集を続ける
    }
  }

  return (
    <div className={cx(styles.row, className)}>
      <div className={styles.fieldArea}>
        {renderInput({
          ref: inputRef,
          value: draft ?? value ?? '',
          onChange: (event) => setDraft(event.target.value),
          readOnly: !isEditing,
          tabIndex: isEditing ? undefined : -1,
          'aria-invalid': errorMessage !== null,
          'aria-describedby': errorMessage ? errorId : undefined,
          className: isEditing ? styles.editing : styles.viewing,
        })}
        {errorMessage && (
          <p id={errorId} className={styles.message}>
            {errorMessage}
          </p>
        )}
        {isEditing && saveFailed && (
          <p role="alert" className={styles.message}>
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
              disabled={isSaving}
            />
            <Button
              visual="primary"
              size="compact"
              icon={saveIcon}
              label="Save"
              onClick={save}
              disabled={errorMessage !== null || isSaving}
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
  // 表示中も透明な 1px の枠を確保し、編集に切り替えても位置がずれないようにする
  viewing: css({
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderColor: 'transparent',
    // 読み取り専用でもクリックで文字カーソルが点滅するため、見えなくする
    caretColor: 'transparent',
    _focus: { outlineStyle: 'none' },
  }),
  // テキスト入力欄はマウスでも :focus-visible になるため、輪郭線は消して青い枠だけで示す
  editing: css({
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderColor: 'border.input',
    caretColor: 'border.input',
    _focus: { outlineStyle: 'none' },
  }),
  message: css({
    paddingTop: '10',
    paddingLeft: '10',
    fontSize: 'caption',
    color: 'text.error',
  }),
}
