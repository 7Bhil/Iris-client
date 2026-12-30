const DECIMAL_PATTERN = /^([+-]?)(\d+)(?:\.(\d+))?$/

function parseDecimal(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Les montants doivent être fournis sous forme de chaînes décimales.')
  }

  const match = DECIMAL_PATTERN.exec(value)
  if (!match) {
    throw new TypeError(`Montant décimal invalide : ${value}`)
  }

  return {
    sign: match[1] === '-' ? -1n : 1n,
    integer: match[2],
    fraction: match[3] || '',
  }
}

function toScaledInteger(decimal, scale) {
  const digits = `${decimal.integer}${decimal.fraction.padEnd(scale, '0')}`
  return decimal.sign * BigInt(digits)
}

function fromScaledInteger(value, scale) {
  const negative = value < 0n
  const digits = (negative ? -value : value).toString().padStart(scale + 1, '0')

  if (scale === 0) return `${negative ? '-' : ''}${digits}`

  const integer = digits.slice(0, -scale)
  const fraction = digits.slice(-scale).replace(/0+$/, '')
  return `${negative ? '-' : ''}${integer}${fraction ? `.${fraction}` : ''}`
}

export function getBalanceCheck(totalDebit, totalCredit) {
  const debit = parseDecimal(totalDebit)
  const credit = parseDecimal(totalCredit)
  const scale = Math.max(debit.fraction.length, credit.fraction.length)
  const difference = toScaledInteger(debit, scale) - toScaledInteger(credit, scale)

  return {
    balanced: difference === 0n,
    difference: fromScaledInteger(difference < 0n ? -difference : difference, scale),
  }
}

export function isZeroDecimal(value) {
  const decimal = parseDecimal(value)
  return BigInt(`${decimal.integer}${decimal.fraction}`) === 0n
}

export function formatDecimal(value, currency, locale = 'fr-FR') {
  const decimal = parseDecimal(value)
  const currencyDigits = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).resolvedOptions().maximumFractionDigits
  const meaningfulFraction = decimal.fraction.replace(/0+$/, '')
  const fractionDigits = Math.max(currencyDigits, meaningfulFraction.length)
  const fraction = meaningfulFraction.padEnd(fractionDigits, '0')
  const integer = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(BigInt(decimal.integer))
  const decimalSeparator = new Intl.NumberFormat(locale)
    .formatToParts(1.1)
    .find((part) => part.type === 'decimal')?.value

  return `${decimal.sign < 0n ? '-' : ''}${integer}${fraction ? `${decimalSeparator}${fraction}` : ''}`
}

