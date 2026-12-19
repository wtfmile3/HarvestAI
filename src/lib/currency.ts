const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

/** Format a number as Indian Rupees, e.g. ₹1,25,000 */
export function inr(n: number): string {
  return inrFmt.format(n)
}

/** ₹25/kg style rate string */
export function ratePerKg(rate: number): string {
  return `${inr(rate)}/kg`
}
