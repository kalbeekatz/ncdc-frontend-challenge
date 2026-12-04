import { css } from 'styled-system/css'
import type { Content } from '../schema'
import { BodyField } from './BodyField'
import { TitleField } from './TitleField'

type ContentViewProps = {
  content: Content
}

/** ページのタイトルと本文を表示し、それぞれを編集できるようにする */
export function ContentView({ content }: ContentViewProps) {
  return (
    <article className={styles.root}>
      <TitleField contentId={content.id} value={content.title} />
      <BodyField contentId={content.id} value={content.body} />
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
