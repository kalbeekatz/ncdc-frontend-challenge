// TODO: 新規作成時に初期タイトルを送る方針にした場合は、この表示の扱いを見直す
/** タイトルが未設定のページの表示名 */
export const UNTITLED_LABEL = '無題'

/** タイトルが未設定（null・空文字）のページは「無題」と表示する */
export function displayTitle(title: string | null): string {
  return title === null || title === '' ? UNTITLED_LABEL : title
}
