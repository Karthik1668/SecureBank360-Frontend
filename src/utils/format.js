const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function money(value) {
  const num = Number(value)
  if (Number.isNaN(num)) return '₹0.00'
  return inrFormatter.format(num)
}

export function dateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function maskAccount(accountNumber) {
  if (!accountNumber) return 'XXXXXXXXXX'
  const str = String(accountNumber)
  return 'XXXXXX' + str.slice(-4)
}