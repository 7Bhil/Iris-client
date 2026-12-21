import { useRef } from 'react'

const OTP_LENGTH = 6

export default function MfaCodeInput({
  value = '',
  onChange,
  disabled = false,
  hasError = false,
  describedBy = '',
  messages,
}) {
  const inputRefs = useRef([])
  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => {
    const ch = value[idx] || ''
    return /^\d$/.test(ch) ? ch : ''
  })
  const enteredCount = digits.filter(Boolean).length
  const remaining = OTP_LENGTH - enteredCount

  const serializeDigits = (slots) => slots.map((slot) => (slot ? slot : ' ')).join('').trimEnd()

  const focusIndex = (index) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index))
    inputRefs.current[clamped]?.focus()
  }

  const updateAt = (index, rawChar) => {
    const cleaned = String(rawChar || '').replace(/\D/g, '')
    if (!cleaned) {
      const next = [...digits]
      next[index] = ''
      onChange(serializeDigits(next))
      return
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH)
      onChange(pasted)
      focusIndex(Math.min(pasted.length, OTP_LENGTH - 1))
      return
    }

    const next = [...digits]
    next[index] = cleaned
    onChange(serializeDigits(next))
    if (index < OTP_LENGTH - 1) {
      focusIndex(index + 1)
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      focusIndex(index - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      focusIndex(index + 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      focusIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      focusIndex(OTP_LENGTH - 1)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      const next = [...digits]
      if (next[index]) {
        next[index] = ''
        onChange(serializeDigits(next))
      } else if (index > 0) {
        next[index - 1] = ''
        onChange(serializeDigits(next))
        focusIndex(index - 1)
      }
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!pasted) return
    onChange(pasted)
    focusIndex(Math.min(pasted.length, OTP_LENGTH - 1))
  }

  return (
    <div className="iris-mfa-wrapper">
      <div
        role="group"
        aria-label={messages.mfa.groupLabel}
        className="iris-mfa-grid"
        onPaste={handlePaste}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={OTP_LENGTH}
            value={digit}
            disabled={disabled}
            aria-label={messages.mfa.digitLabel(index + 1)}
            aria-invalid={hasError ? 'true' : 'false'}
            aria-describedby={describedBy || undefined}
            className={`iris-mfa-digit ${hasError ? 'is-error' : ''}`}
            onChange={(e) => updateAt(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      <p className="iris-sr-only" aria-live="polite" aria-atomic="true">
        {messages.mfa.digitsRemaining(remaining)}
      </p>
    </div>
  )
}
