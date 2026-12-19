import React from 'react'
import { Link } from 'react-router-dom'
import { Sprout, ArrowLeft, Volume2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { speak } from '../lib/i18n'

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-extrabold text-xl">
      <span className="bg-primary text-white rounded-lg p-1.5"><Sprout size={22} /></span>
      <span className={dark ? 'text-white' : 'text-forest'}>Agri<span className="text-primary">Bulk</span></span>
    </Link>
  )
}

export function Btn({ children, onClick, to, variant = 'primary', className = '', type = 'button', disabled }: {
  children: React.ReactNode
  onClick?: () => void
  to?: string
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  const cls = {
    primary: 'bg-primary hover:bg-forest text-white',
    secondary: 'bg-light text-forest hover:bg-green-200',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'bg-transparent text-muted hover:bg-black/5',
    outline: 'border-2 border-primary text-primary hover:bg-light',
  }[variant]
  const base = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold px-5 py-3 transition disabled:opacity-50 disabled:cursor-not-allowed ${cls} ${className}`
  if (to) return <Link to={to} className={base}>{children}</Link>
  return <button type={type} onClick={onClick} disabled={disabled} className={base}>{children}</button>
}

export function Card({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return <div onClick={onClick} className={`bg-white rounded-2xl border border-black/5 shadow-sm ${className}`}>{children}</div>
}

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: string; back?: string }) {
  return (
    <div className="mb-6">
      {back && (
        <Link to={back} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink mb-2">
          <ArrowLeft size={16} /> Back
        </Link>
      )}
      <h1 className="text-2xl md:text-3xl font-extrabold text-ink">{title}</h1>
      {subtitle && <p className="text-muted mt-1">{subtitle}</p>}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-ink mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </label>
  )
}

export const inputCls = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary'

export function Badge({ children, color = 'green' }: { children: React.ReactNode; color?: 'green' | 'amber' | 'red' | 'gray' | 'blue' }) {
  const cls = {
    green: 'bg-light text-forest',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-700',
    gray: 'bg-gray-100 text-gray-600',
    blue: 'bg-blue-100 text-blue-700',
  }[color]
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{children}</span>
}

export function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <Card className="p-5 flex items-center gap-4">
      {icon && <div className="bg-light text-primary rounded-xl p-3">{icon}</div>}
      <div>
        <div className="text-xs text-muted font-medium uppercase tracking-wide">{label}</div>
        <div className="text-xl font-extrabold text-ink">{value}</div>
      </div>
    </Card>
  )
}

/** Large touch-friendly farmer step button */
export function BigButton({ children, onClick, disabled, tone = 'primary' }: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean
  tone?: 'primary' | 'light' | 'danger'
}) {
  const cls = {
    primary: 'bg-primary text-white',
    light: 'bg-light text-forest',
    danger: 'bg-red-50 text-red-700 border border-red-200',
  }[tone]
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-full rounded-2xl ${cls} font-bold text-lg py-4 px-6 flex items-center justify-center gap-3 shadow-sm active:scale-[0.99] transition disabled:opacity-50`}>
      {children}
    </button>
  )
}

/** Voice guidance button for farmer screens */
export function VoiceButton({ text }: { text: string }) {
  const { lang } = useStore()
  return (
    <button onClick={() => speak(text, lang)} title="Listen"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-light rounded-full px-3 py-1.5 hover:bg-green-200">
      <Volume2 size={14} /> Listen
    </button>
  )
}

export function EmptyState({ icon, title, desc, action }: { icon: React.ReactNode; title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <Card className="p-10 text-center">
      <div className="flex justify-center text-muted/50 mb-3">{icon}</div>
      <h3 className="font-bold text-lg text-ink">{title}</h3>
      {desc && <p className="text-muted text-sm mt-1">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  )
}
