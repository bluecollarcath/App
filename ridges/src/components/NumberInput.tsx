import { useState, type InputHTMLAttributes } from 'react'
import { cleanNumberText } from '../lib/numberText'

/**
 * A number box you can clear and retype. It keeps what you typed (including an empty box or a
 * trailing "."), reports 0 while it's empty, and selects its contents when tapped.
 */
export function NumberInput({
  value,
  onChange,
  ...rest
}: { value: number; onChange: (n: number) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  const [text, setText] = useState(() => (Number.isFinite(value) ? String(value) : ''))
  const [shown, setShown] = useState(value)

  // The value changed from outside (e.g. a preset button): show it.
  const parsed = text === '' || text === '-' || text === '.' ? 0 : Number(text)
  if (value !== shown) {
    setShown(value)
    if (value !== parsed) setText(Number.isFinite(value) ? String(value) : '')
  }

  return (
    <input
      {...rest}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={text}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const t = cleanNumberText(e.target.value)
        if (!/^-?\d*\.?\d*$/.test(t)) return // ignore letters
        setText(t)
        const n = t === '' || t === '-' || t === '.' || t === '-.' ? 0 : Number(t)
        setShown(n)
        onChange(n)
      }}
    />
  )
}
