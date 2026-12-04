import { describe, expect, it } from 'vitest'
import { bodyInputSchema, titleInputSchema } from './inputSchema'

const text = (length: number) => 'あ'.repeat(length)

describe('titleInputSchema（1〜50 文字）', () => {
  it.each([
    [0, false],
    [1, true],
    [50, true],
    [51, false],
  ])('%d 文字 → 有効: %s', (length, valid) => {
    expect(titleInputSchema.safeParse(text(length)).success).toBe(valid)
  })
})

describe('bodyInputSchema（10〜2000 文字）', () => {
  it.each([
    [9, false],
    [10, true],
    [2000, true],
    [2001, false],
  ])('%d 文字 → 有効: %s', (length, valid) => {
    expect(bodyInputSchema.safeParse(text(length)).success).toBe(valid)
  })
})
