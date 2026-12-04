export const UNTITLED_LABEL = '無題'

/** 新規作成したページはタイトルが null になる */
export function displayTitle(title: string | null): string {
  return title === null || title === '' ? UNTITLED_LABEL : title
}
