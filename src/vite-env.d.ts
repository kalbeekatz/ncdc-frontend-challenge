/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** バックエンド API の URL（未指定なら http://localhost:3000） */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
