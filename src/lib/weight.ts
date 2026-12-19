/** All quantities are normalized to kilograms. */
export type WeightUnit = 'kg' | 'quintal' | 'tonne'

export function toKg(value: number, unit: WeightUnit): number {
  if (unit === 'quintal') return value * 100
  if (unit === 'tonne') return value * 1000
  return value
}

/** Human friendly weight: 2000 kg -> "20 quintals (2,000 kg)" style */
export function fmtWeight(kg: number): string {
  if (kg >= 1000 && kg % 1000 === 0) return `${kg / 1000} tonne${kg === 1000 ? '' : 's'} (${kg.toLocaleString('en-IN')} kg)`
  if (kg >= 100 && kg % 100 === 0 && kg !== 100) return `${kg / 100} quintals (${kg.toLocaleString('en-IN')} kg)`
  return `${kg.toLocaleString('en-IN')} kg`
}

/** Simple "2,000 kg" display */
export function kgLabel(kg: number): string {
  return `${kg.toLocaleString('en-IN')} kg`
}

export const lotValue = (weightKg: number, ratePerKg: number) => weightKg * ratePerKg
