// A bracket quotes everything up to the next closing bracket, including
// other opening brackets. An unmatched opening bracket stays ordinary text.
export const visitPattern = (pattern: string, visit: (part: string, quoted: boolean) => void) => {
  let cursor = 0
  while (cursor < pattern.length) {
    const start = pattern.indexOf('[', cursor)
    const end = start < 0 ? -1 : pattern.indexOf(']', start + 1)
    if (end < 0) break
    if (start > cursor) visit(pattern.slice(cursor, start), false)
    visit(pattern.slice(start + 1, end), true)
    cursor = end + 1
  }
  if (cursor < pattern.length) visit(pattern.slice(cursor), false)
}

export const renderPattern = (pattern: string, render: (part: string) => string) => {
  let text = ''
  visitPattern(pattern, (part, quoted) => {
    text += quoted ? part : render(part)
  })
  return text
}
