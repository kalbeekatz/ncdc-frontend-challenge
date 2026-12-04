import { css } from 'styled-system/css'
import type { Content } from '../schema'
import { EditableField } from './EditableField'

type ContentViewProps = {
  content: Content
}

/** ページのタイトルと本文を表示し、それぞれを編集できるようにする */
export function ContentView({ content }: ContentViewProps) {
  return (
    <article className={styles.root}>
      <EditableField contentId={content.id} field="title" value={content.title} />
      <EditableField contentId={content.id} field="body" value={content.body} />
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
}
