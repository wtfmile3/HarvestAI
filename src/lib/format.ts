/** Indian Rupee formatting with en-IN locale (lakh/crore grouping: ₹1,25,000). */
const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrFmt2 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const numFmt = new Intl.NumberFormat('en-IN');

export const inr = (n: number): string => inrFmt.format(Math.round(n));
export const inr2 = (n: number): string => inrFmt2.format(n);
export const inrKg = (n: number): string => `${inr(n)}/kg`;
export const num = (n: number): string => numFmt.format(n);
export const kg = (n: number): string => `${num(n)} kg`;

/** Compact Indian style: ₹1.25 L / ₹2.3 Cr for big numbers. */
export function inrShort(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${numFmt.format(Math.round(n))}`;
  return `₹${Math.round(n)}`;
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return fmtDate(iso);
}

export const uid = (): string =>
  Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

/** Deterministic pseudo-random in [0,1) from a string seed. */
export function seededRand(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/** Deterministic day index for "today's price" simulation. */
export function dayIndex(): number {
  return Math.floor(Date.now() / 86400000);
}

/** Today's simulated mandi price for a crop with a given base price. */
export function todayPrice(base: number, crop: string): number {
  const r = seededRand(crop + ':' + dayIndex());
  const swing = (r - 0.5) * 0.16;
  return Math.max(2, Math.round(base * (1 + swing)));
}

/** 30-day price series (deterministic) for trends chart. */
export function priceSeries(base: number, crop: string, days = 30): number[] {
  const out: number[] = [];
  let v = base;
  for (let i = days; i >= 0; i--) {
    const r = seededRand(crop + ':' + (dayIndex() - i));
    v = v * 0.82 + base * 0.18 + (r - 0.5) * base * 0.1;
    out.push(Math.max(2, Math.round(v)));
  }
  return out;
}
