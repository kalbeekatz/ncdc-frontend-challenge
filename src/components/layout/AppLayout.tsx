import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import { css } from 'styled-system/css'
import logoUrl from '@/assets/icons/logo.svg'

type AppLayoutProps = {
  /** サイドバーのメニュー一覧（ページ一覧の機能が差し込む） */
  sidebarContent?: ReactNode
}

// 画面全体の骨組み：左にサイドバー（280px）、右にメインペインとフッター（docs/design-spec.md §1〜2）
export function AppLayout({ sidebarContent }: AppLayoutProps) {
  return (
    <div className={styles.root}>
      <aside className={styles.sidebar} aria-label="ページ一覧">
        <div className={styles.logo}>
          <img src={logoUrl} alt="" width={32} height={32} />
          <span className={styles.serviceName}>ServiceName</span>
        </div>
        <div className={styles.sidebarBody}>{sidebarContent}</div>
        {/* TODO: ページの作成・削除のボタン（Edit / New page / Done）を置く */}
        <div className={styles.sidebarFooter} />
      </aside>
      <div className={styles.mainColumn}>
        <main className={styles.main}>
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <small className={styles.footerText}>Copyright © 2021 Sample</small>
          <small className={styles.footerText}>運営会社</small>
        </footer>
      </div>
    </div>
  )
}

const styles = {
  root: css({
    display: 'flex',
    height: 'full',
  }),
  sidebar: css({
    display: 'flex',
    flexDirection: 'column',
    flexShrink: '0',
    width: 'sidebar',
    height: 'full',
    backgroundColor: 'bg.surface',
    borderRightWidth: 'thin',
    borderRightStyle: 'solid',
    borderRightColor: 'border.divider',
  }),
  logo: css({
    display: 'flex',
    alignItems: 'center',
    gap: '10',
    paddingTop: '30',
    paddingBottom: '20',
    paddingLeft: '40',
  }),
  serviceName: css({
    fontSize: 'title',
    fontWeight: 'bold',
    color: 'text.logo',
  }),
  sidebarBody: css({
    flex: '1',
    overflowY: 'auto',
    paddingLeft: '40',
  }),
  sidebarFooter: css({
    flexShrink: '0',
    height: 'footer',
    backgroundColor: 'bg.canvas',
  }),
  mainColumn: css({
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minWidth: '0',
  }),
  main: css({
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minHeight: '0',
    marginTop: '30',
    marginLeft: '40',
    marginRight: '40',
    padding: '30',
    backgroundColor: 'bg.canvas',
    borderRadius: 'lg',
  }),
  footer: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: '0',
    height: 'footer',
    paddingLeft: '40',
    paddingRight: '40',
    backgroundColor: 'bg.surface',
  }),
  footerText: css({
    fontSize: 'caption',
  }),
}
