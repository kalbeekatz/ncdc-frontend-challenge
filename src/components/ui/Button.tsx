import type { ComponentProps } from 'react'
import { css, cva, cx, type RecipeVariantProps } from 'styled-system/css'

// cva はすべての variant の CSS を生成するため、visual などを変数で渡しても CSS が欠けない
const buttonRecipe = cva({
  base: {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    flexShrink: '0',
    height: 'button',
    paddingTop: '2',
    borderRadius: 'sm',
    borderWidth: 'none',
    fontSize: 'minimum',
    fontWeight: 'bold',
    lineHeight: 'minimum',
    cursor: 'pointer',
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
  },
  variants: {
    visual: {
      primary: {
        backgroundColor: 'action.primary.default',
        color: 'text.inverse',
        _enabled: {
          _hover: { backgroundColor: 'action.primary.hover' },
          _active: { backgroundColor: 'action.primary.pressed' },
        },
      },
      secondary: {
        // 上下 2px の枠線の分だけ上の余白をなくし、アイコンを上端から 2px、ラベルを 26px にそろえる
        paddingTop: '0',
        backgroundColor: 'action.secondary.default',
        color: 'action.secondary.foreground',
        borderWidth: 'thick',
        borderStyle: 'solid',
        borderColor: 'action.secondary.foreground',
        _enabled: {
          _hover: { backgroundColor: 'action.secondary.hover' },
          _active: { backgroundColor: 'action.secondary.pressed' },
        },
      },
      normal: {
        backgroundColor: 'action.normal.default',
        color: 'text.inverse',
        _enabled: {
          _hover: { backgroundColor: 'action.normal.hover' },
          _active: { backgroundColor: 'action.normal.pressed' },
        },
      },
    },
    size: {
      wide: { width: 'buttonLabeled' },
      compact: { width: 'button' },
    },
  },
  defaultVariants: {
    visual: 'primary',
    size: 'wide',
  },
})

type ButtonProps = Omit<ComponentProps<'button'>, 'children'> &
  RecipeVariantProps<typeof buttonRecipe> & {
    /** アイコン画像の URL */
    icon: string
    label: string
  }

export function Button({ icon, label, visual, size, className, type, ...props }: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={cx(buttonRecipe({ visual, size }), className)}
      {...props}
    >
      <img src={icon} alt="" width={24} height={24} className={iconStyle} />
      {label}
    </button>
  )
}

const iconStyle = css({ width: 'icon', height: 'icon' })
