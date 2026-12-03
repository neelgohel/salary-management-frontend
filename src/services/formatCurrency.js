export default function formatCurrency(amount, currency) {
  if (amount === null || amount === undefined || amount === '') return '-'
  if (typeof currency !== 'string' || !currency.trim()) return '-'

  const numericAmount =
    typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(numericAmount)) {
    throw new TypeError('Amount must be a finite number.')
  }

  if(numericAmount >= 0){
    return `${currency}${numericAmount.toLocaleString("en-US")}`
  } else {
    return `-${currency}${Math.abs(numericAmount).toLocaleString("en-US")}`
  }
}
