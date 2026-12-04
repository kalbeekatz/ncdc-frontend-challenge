import { css, cx } from 'styled-system/css'
import { InlineEditField } from '@/components/ui/InlineEditField'
import { UNTITLED_LABEL } from '../displayTitle'
import { bodyInputSchema, titleInputSchema } from '../inputSchema'
import { useUpdateContentMutation } from '../queries'
import type { Content } from '../schema'

type ContentViewProps = {
  content: Content
}

export function ContentView({ content }: ContentViewProps) {
  // mutation を 1 つにすると、片方の保存中・失敗がもう片方にも影響するため、項目ごとに分ける
  const titleMutation = useUpdateContentMutation(content.id)
  const bodyMutation = useUpdateContentMutation(content.id)

  return (
    <article className={styles.root}>
      <InlineEditField
        value={content.title}
        schema={titleInputSchema}
        onSave={(title) => titleMutation.mutateAsync({ title })}
        isSaving={titleMutation.isPending}
        saveFailed={titleMutation.isError}
        onEditStart={titleMutation.reset}
        renderInput={({ className, ...inputProps }) => (
          // 長いタイトルも折り返して全文を表示するため textarea にする
          <textarea
            {...inputProps}
            rows={1}
            aria-label="タイトル"
            // 編集中は出さない（値が入っているように見えるため）
            placeholder={inputProps.readOnly ? UNTITLED_LABEL : undefined}
            className={cx(
              className,
              styles.titleInput,
              !inputProps.readOnly && styles.titleEditing,
            )}
          />
        )}
      />
      <InlineEditField
        value={content.body}
        schema={bodyInputSchema}
        onSave={(body) => bodyMutation.mutateAsync({ body })}
        isSaving={bodyMutation.isPending}
        saveFailed={bodyMutation.isError}
        onEditStart={bodyMutation.reset}
        className={styles.bodyRow}
        renderInput={({ className, ...inputProps }) => (
          <textarea {...inputProps} aria-label="本文" className={cx(className, styles.bodyInput)} />
        )}
      />
    </article>
  )
}

const styles = {
  root: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '20',
    flex: '1',
    minHeight: '0',
  }),
  titleInput: css({
    width: 'full',
    // 未対応のブラウザでは rows={1} の高さ（1 行）のままになる
    fieldSizing: 'content',
    paddingLeft: '30',
    paddingRight: '30',
    borderRadius: 'md',
    fontSize: 'title',
    fontWeight: 'bold',
    // 1 行のとき、上下の枠（1px ずつ）と合わせてデザインの高さ 40px になる
    lineHeight: 'titleInField',
    resize: 'none',
    overflowWrap: 'anywhere',
  }),
  titleEditing: css({
    backgroundColor: 'bg.surface',
  }),
  // TODO: デザインでは本文の編集中、本文カードとメインペインが画面下端まで伸び、フッターが消える
  bodyRow: css({
    flex: '1',
    minHeight: '0',
  }),
  bodyInput: css({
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
