/** タイトルが未設定（null・空文字）のページは「無題」と表示する */
export function displayTitle(title: string | null): string {
  return title === null || title === '' ? '無題' : title
}
