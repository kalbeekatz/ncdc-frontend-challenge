/** タイトルが未設定のページの表示名 */
export const UNTITLED_LABEL = '無題'

/** タイトルが未設定（null・空文字）のページは「無題」と表示する。新規作成したページはタイトルが null になる */
export function displayTitle(title: string | null): string {
  return title === null || title === '' ? UNTITLED_LABEL : title
}
