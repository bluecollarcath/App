/** "05" → "5", "007.5" → "7.5", "0.5" stays; strips commas and spaces from pasted numbers. */
export function cleanNumberText(text: string): string {
  return text.replace(/[,\s]/g, '').replace(/^(-?)0+(?=\d)/, '$1')
}
