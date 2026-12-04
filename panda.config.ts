import { defineConfig } from '@pandacss/dev'

// デザイントークンの定義（docs/tech-selection.md §7、docs/design-spec.md §2〜5）
// コンポーネントは semanticTokens（bg.*、text.* など）を参照し、基本トークンを直接使わない
export default defineConfig({
  // v2 はプリセットを自動で含まない。preset-base（ユーティリティ・条件）だけを使い、
  // 既定のテーマ（preset-panda の汎用カラーなど）は入れない。デザイン外のトークンを使えなくするため
  presets: ['@pandacss/preset-base'],
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
  outdir: 'styled-system',
  jsxFramework: 'react',
  strictTokens: true,
  strictPropertyValues: true,

  theme: {
    extend: {
      tokens: {
        colors: {
          white: { value: '#FFFFFF' },
          blue: {
            focus: { value: '#32A8F8' },
            500: { value: '#4CB3F8' },
            600: { value: '#3C8EC4' },
            700: { value: '#347CAB' },
            50: { value: '#F5F8FA' },
          },
          red: {
            600: { value: '#D32F2F' },
          },
          gray: {
            900: { value: '#1A1A1A' },
            800: { value: '#333333' },
            500: { value: '#808080' },
            400: { value: '#999999' },
            300: { value: '#B3B3B3' },
            200: { value: '#CCCCCC' },
            150: { value: '#E6E6E6' },
          },
        },
        fonts: {
          body: { value: '"Noto Sans JP", sans-serif' },
        },
        fontSizes: {
          minimum: { value: '10px' },
          caption: { value: '12px' },
          body: { value: '16px' },
          title: { value: '24px' },
        },
        fontWeights: {
          regular: { value: '400' },
          bold: { value: '700' },
        },
        lineHeights: {
          minimum: { value: '10px' },
          body: { value: '1.5' },
          title: { value: '40px' },
          // 枠（上下 1px ずつ）の内側に置くタイトル。枠と合わせて 40px になる
          titleInField: { value: '38px' },
        },
        spacing: {
          0: { value: '0' },
          1: { value: '1px' },
          2: { value: '2px' },
          10: { value: '10px' },
          20: { value: '20px' },
          26: { value: '26px' },
          30: { value: '30px' },
          40: { value: '40px' },
        },
        radii: {
          sm: { value: '4px' },
          md: { value: '8px' },
          lg: { value: '16px' },
        },
        sizes: {
          0: { value: '0' },
          full: { value: '100%' },
          icon: { value: '24px' },
          logo: { value: '32px' },
          button: { value: '40px' },
          buttonLabeled: { value: '90px' },
          sidebar: { value: '280px' },
          footer: { value: '60px' },
          menuItem: { value: '44px' },
        },
        borderWidths: {
          none: { value: '0' },
          thin: { value: '1px' },
          thick: { value: '2px' },
        },
        opacity: {
          disabled: { value: '0.25' },
        },
      },
      semanticTokens: {
        colors: {
          bg: {
            canvas: { value: '{colors.blue.50}' },
            surface: { value: '{colors.white}' },
            selected: { value: '{colors.blue.50}' },
          },
          text: {
            default: { value: '{colors.gray.800}' },
            logo: { value: '{colors.gray.900}' },
            selected: { value: '{colors.blue.focus}' },
            inverse: { value: '{colors.white}' },
            // デザインに定義がないため独自に追加（白背景・#F5F8FA 上で読める濃さの赤）
            error: { value: '{colors.red.600}' },
          },
          // ボタンの状態ごとの色（docs/design-spec.md §5）
          action: {
            primary: {
              default: { value: '{colors.blue.500}' },
              hover: { value: '{colors.blue.600}' },
              pressed: { value: '{colors.blue.700}' },
            },
            secondary: {
              default: { value: '{colors.white}' },
              hover: { value: '{colors.gray.200}' },
              pressed: { value: '{colors.gray.300}' },
              foreground: { value: '{colors.blue.500}' },
            },
            normal: {
              default: { value: '{colors.gray.300}' },
              hover: { value: '{colors.gray.400}' },
              pressed: { value: '{colors.gray.500}' },
            },
            icon: {
              hover: { value: '{colors.gray.150}' },
              pressed: { value: '{colors.gray.200}' },
            },
          },
          border: {
            divider: { value: '{colors.blue.50}' },
            input: { value: '{colors.blue.500}' },
            focus: { value: '{colors.blue.focus}' },
          },
        },
      },
    },
  },

  globalCss: {
    'html, body, #root': {
      height: 'full',
    },
    body: {
      fontFamily: 'body',
      fontSize: 'body',
      color: 'text.default',
      backgroundColor: 'bg.surface',
    },
  },
})
