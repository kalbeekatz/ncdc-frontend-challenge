import { css, cx } from 'styled-system/css'
import { InlineEditField } from '@/components/ui/InlineEditField'
import { bodyInputSchema } from '../inputSchema'
import { useUpdateContentMutation } from '../queries'

type BodyFieldProps = {
  contentId: number
  value: string | null
}

/** ページの本文の表示と編集 */
export function BodyField({ contentId, value }: BodyFieldProps) {
  const mutation = useUpdateContentMutation(contentId)

  return (
    <InlineEditField
      value={value}
      schema={bodyInputSchema}
      onSave={(body) => mutation.mutateAsync({ body })}
      isSaving={mutation.isPending}
      saveFailed={mutation.isError}
      onEditStart={mutation.reset}
      className={styles.row}
      renderInput={({ className, ...inputProps }) => (
        <textarea {...inputProps} aria-label="本文" className={cx(className, styles.textarea)} />
      )}
    />
  )
}

const styles = {
  // TODO: デザインでは本文の編集中、本文カードとメインペインが画面下端まで伸び、フッターが消える（docs/design-spec.md §7）
  row: css({
    flex: '1',
    minHeight: '0',
  }),
  textarea: css({
    flex: '1',
    minHeight: '0',
    width: 'full',
    paddingTop: '26',
    paddingBottom: '26',
    paddingLeft: '30',
    paddingRight: '30',
    backgroundColor: 'bg.surface',
    borderRadius: 'md',
    fontSize: 'body',
    lineHeight: 'body',
    resize: 'none',
    overflowWrap: 'anywhere',
  }),
}
