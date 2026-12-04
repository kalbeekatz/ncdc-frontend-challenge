import { type ChangeEvent, type ReactNode, type RefObject, useId, useRef, useState } from 'react'
import { css, cx } from 'styled-system/css'
import type { z } from 'zod'
import cancelIcon from '@/assets/icons/cancel.svg'
import editIcon from '@/assets/icons/edit.svg'
import saveIcon from '@/assets/icons/save.svg'
import { Button } from './Button'

/** InlineEditField が入力欄に渡す props。入力欄の要素（input / textarea）と見た目は呼ぶ側が決める */
export type InlineEditInputProps = {
  ref: RefObject<(HTMLInputElement & HTMLTextAreaElement) | null>
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  /** 表示中は読み取り専用。編集中かどうかの判定にも使える */
  readOnly: boolean
  /** 表示中は Tab で止まらない（編集は Edit ボタンから始める） */
  tabIndex: number | undefined
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  /** 表示中・編集中の枠の色など。呼ぶ側の className と cx で合わせる（同じプロパティは指定しないこと） */
  className: string
}

type InlineEditFieldProps = {
  /** サーバーにある現在の値 */
  value: string | null
  /** 入力の検証ルール */
  schema: z.ZodType<string>
  /** 保存処理。解決したら表示に戻り、失敗したら編集を続ける */
  onSave: (value: string) => Promise<unknown>
  isSaving: boolean
  saveFailed: boolean
  /** 編集を始めたときに呼ぶ（前回の保存エラーを消す、など） */
  onEditStart?: () => void
  /** 入力欄の描画。表示中も編集中も同じ要素を使い、要素を差し替えない */
  renderInput: (props: InlineEditInputProps) => ReactNode
  /** 配置用（本文だけ高さいっぱいに伸ばす、など） */
  className?: string
}

/**
 * 1 つの値を、Edit で編集・Save で保存・Cancel で破棄する部品（docs/design-spec.md §7）。
 * 編集の流れ（状態、検証、エラー表示、ボタン）だけを持ち、何をどう保存するかは呼ぶ側が決める。
 */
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
  // 編集中の入力値。null は「編集していない」を表す（編集中かどうかを別の状態で持たない）
  const [draft, setDraft] = useState<string | null>(null)
  const isEditing = draft !== null
  const inputRef = useRef<(HTMLInputElement & HTMLTextAreaElement) | null>(null)
  const errorId = useId()

  const validation = isEditing ? schema.safeParse(draft) : null
  const errorMessage = validation?.success === false ? validation.error.issues[0]?.message : null

  const startEditing = () => {
    onEditStart?.()
    setDraft(value ?? '')
    // Edit ボタンは消えるので、入力欄にフォーカスを移す（フォーカスの行き場をなくさない）。
    // 入力欄は表示中も存在するので、描画を待たずにここで移せる。スクロール位置は動かさない
    inputRef.current?.focus({ preventScroll: true })
  }
  const cancelEditing = () => setDraft(null)

  const save = async () => {
    // 表示とは別に、送信の直前にも検証する
    const result = schema.safeParse(draft)
    if (!result.success) return
    // 変更がなければ送信しない
    if (result.data === (value ?? '')) {
      cancelEditing()
      return
    }
    try {
      await onSave(result.data)
      cancelEditing()
    } catch {
      // 失敗は saveFailed で表示し、入力内容を残したまま編集を続ける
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
  // 表示中も 1px の枠（透明）を確保し、編集で枠の色が付いても位置がずれないようにする（docs/design-spec.md §7）
  viewing: css({
    borderWidth: 'thin',
    borderStyle: 'solid',
    borderColor: 'transparent',
    // 読み取り専用でもクリックでフォーカスが当たり、文字カーソルが点滅するため見えなくする（文字の選択はできる）
    caretColor: 'transparent',
    _focus: { outlineStyle: 'none' },
  }),
  // 編集中：デザインどおり 1px の青い枠と青いカーソルで示す。
  // テキスト入力欄はマウスでのフォーカスでも :focus-visible になるため、ブラウザ既定の輪郭線は消す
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
