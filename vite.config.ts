/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import { pandacss } from '@pandacss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Panda のプラグインはフレームワークのプラグインより前に置く（公式の指定）
  plugins: [pandacss(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'styled-system': fileURLToPath(new URL('./styled-system', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
