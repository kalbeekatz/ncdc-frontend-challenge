import { css } from 'styled-system/css'
import { displayTitle } from '../displayTitle'
import type { Content } from '../schema'

type ContentViewProps = {
  content: Content
}

/** ページのタイトルと本文を表示する（編集は別の PR で追加する） */
export function ContentView({ content }: ContentViewProps) {
  return (
    <article className={styles.root}>
      <h1 className={styles.title}>{displayTitle(content.title)}</h1>
      <div className={styles.body}>{content.body}</div>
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
  title: css({
    paddingLeft: '30',
    paddingRight: '30',
    fontSize: 'title',
    fontWeight: 'bold',
    lineHeight: 'title',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  }),
  body: css({
    flex: '1',
    minHeight: '0',
    overflowY: 'auto',
    paddingTop: '26',
    paddingBottom: '26',
    paddingLeft: '30',
    paddingRight: '30',
    backgroundColor: 'bg.surface',
    borderRadius: 'md',
    lineHeight: 'body',
    // 本文の改行をそのまま表示する（docs/backend-spec.md §10 #12）
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  }),
}
