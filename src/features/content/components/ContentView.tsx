import { css, cx } from 'styled-system/css'
import { InlineEditField } from '@/components/ui/InlineEditField'
import { UNTITLED_LABEL } from '../displayTitle'
import { bodyInputSchema, titleInputSchema } from '../inputSchema'
import { useUpdateContentMutation } from '../queries'
import type { Content } from '../schema'

type ContentViewProps = {
  content: Content
}

/** ページのタイトルと本文を表示し、それぞれを編集できるようにする */
export function ContentView({ content }: ContentViewProps) {
  // タイトルと本文の保存は独立させる。mutation を 1 つにすると、片方の保存中・失敗が
  // もう片方の Save ボタンやエラー表示にも影響するため、項目ごとに分ける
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
          // 長いタイトルも折り返して全文を表示するため textarea にする（サイドバーでは省略表示）。
          // 高さは CSS の field-sizing で内容に合わせる。タイトル内の改行は現時点では許容する
          <textarea
            {...inputProps}
            rows={1}
            aria-label="タイトル"
            // タイトルが空のときは表示中だけ「無題」と出す（編集中に出すと値が入っているように見える）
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
    // 内容に合わせて高さを伸ばす。未対応のブラウザでは rows={1} の高さ（1 行）のままになる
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
  // デザインでは、タイトルは編集中だけ白い背景になる（表示中は背景なし）
  titleEditing: css({
    backgroundColor: 'bg.surface',
  }),
  // TODO: デザインでは本文の編集中、本文カードとメインペインが画面下端まで伸び、フッターが消える（docs/design-spec.md §7）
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
