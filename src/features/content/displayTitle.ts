// TODO: 新規作成時に初期タイトルを送る方針にした場合は、この表示の扱いを見直す
/** タイトルが未設定（null・空文字）のページは「無題」と表示する */
export function displayTitle(title: string | null): string {
  return title === null || title === '' ? '無題' : title
}
