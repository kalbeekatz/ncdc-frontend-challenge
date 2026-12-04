import { css, cx } from 'styled-system/css'
import { InlineEditField } from '@/components/ui/InlineEditField'
import { UNTITLED_LABEL } from '../displayTitle'
import { titleInputSchema } from '../inputSchema'
import { useUpdateContentMutation } from '../queries'

type TitleFieldProps = {
  contentId: number
  value: string | null
}

/** ページのタイトルの表示と編集 */
export function TitleField({ contentId, value }: TitleFieldProps) {
  const mutation = useUpdateContentMutation(contentId)

  return (
    <InlineEditField
      value={value}
      schema={titleInputSchema}
      onSave={(title) => mutation.mutateAsync({ title })}
      isSaving={mutation.isPending}
      saveFailed={mutation.isError}
      onEditStart={mutation.reset}
      renderInput={({ className, ...inputProps }) => (
        <input
          {...inputProps}
          aria-label="タイトル"
          // タイトルが空のときは表示中だけ「無題」と出す（編集中に出すと値が入っているように見える）
          placeholder={inputProps.readOnly ? UNTITLED_LABEL : undefined}
          // 編集を始めてフォーカスが移ったら、カーソルを末尾に置く
          onFocus={(event) => {
            const input = event.currentTarget
            if (!input.readOnly) {
              input.setSelectionRange(input.value.length, input.value.length)
            }
          }}
          className={cx(className, styles.input, !inputProps.readOnly && styles.editing)}
        />
      )}
    />
  )
}

const styles = {
  input: css({
    width: 'full',
    height: 'button',
    paddingLeft: '30',
    paddingRight: '30',
    borderRadius: 'md',
    fontSize: 'title',
    fontWeight: 'bold',
    lineHeight: 'title',
    textOverflow: 'ellipsis',
  }),
  // デザインでは、タイトルは編集中だけ白い背景になる（表示中は背景なし）
  editing: css({
    backgroundColor: 'bg.surface',
  }),
}
