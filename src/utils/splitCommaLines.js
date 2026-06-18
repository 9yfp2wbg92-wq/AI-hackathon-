/**
 * 将含逗号的文案拆成多行展示：逗号后的内容另起一行，原逗号处以空格收尾（末段不加）。
 */
export function splitTextAtCommas(text) {
  const raw = String(text || '').trim()
  if (!raw) return []
  if (!/[，,]/.test(raw)) return [raw]

  const parts = raw
    .split(/[，,]/)
    .map((part) => part.trim())
    .filter(Boolean)

  return parts.map((part, index) =>
    index < parts.length - 1 ? `${part} ` : part,
  )
}

export function expandPoemLinesAtCommas(lines) {
  return (lines || []).flatMap((line) => splitTextAtCommas(line))
}
