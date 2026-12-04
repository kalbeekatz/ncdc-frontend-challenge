import type { ComponentProps } from 'react'
import { css, cx } from 'styled-system/css'

type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** アイコン画像の URL */
  icon: string
  /** 画面には表示せず、アクセシブルな名前に使う */
  label: string
}

export function IconButton({ icon, label, className, type, ...props }: IconButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      aria-label={label}
      className={cx(styles.button, className)}
      {...props}
    >
      <img src={icon} alt="" width={24} height={24} />
    </button>
  )
}

const styles = {
  button: css({
    display: 'inline-flex',
    flexShrink: '0',
    width: 'icon',
    height: 'icon',
    padding: '0',
    borderWidth: 'none',
    borderRadius: 'sm',
    cursor: 'pointer',
    _enabled: {
      _hover: { backgroundColor: 'action.icon.hover' },
      _active: { backgroundColor: 'action.icon.pressed' },
    },
    _disabled: {
      opacity: 'disabled',
      cursor: 'not-allowed',
    },
    _focusVisible: {
      outlineWidth: 'thick',
      outlineStyle: 'solid',
      outlineColor: 'border.focus',
      outlineOffset: '2',
    },
  }),
}
