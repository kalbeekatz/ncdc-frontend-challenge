import { z } from 'zod'

// サーバーは文字数を検証しないため、ここが唯一の検証になる。
// 文字数は length で数える（絵文字などは 1 文字が 2 と数えられることがある）

export const TITLE_MAX_LENGTH = 50
export const BODY_MIN_LENGTH = 10
export const BODY_MAX_LENGTH = 2000

export const titleInputSchema = z
  .string()
  .min(1, 'タイトルを入力してください')
  .max(TITLE_MAX_LENGTH, `タイトルは${TITLE_MAX_LENGTH}文字以下で入力してください`)

export const bodyInputSchema = z
  .string()
  .min(BODY_MIN_LENGTH, `本文は${BODY_MIN_LENGTH}文字以上で入力してください`)
  .max(BODY_MAX_LENGTH, `本文は${BODY_MAX_LENGTH}文字以下で入力してください`)
