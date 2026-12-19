import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Volume2,
  Star,
  X,
  CheckCircle,
  Info,
  AlertCircle,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStore } from '../lib/store';
import { fmtDate } from '../lib/format';
import type { Grade, OrderStatus, ProductStatus } from '../lib/types';

/* ---------- hooks ---------- */

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} — AgriBulk`;
    return () => {
      document.title = 'AgriBulk — Farm to Business, Direct';
    };
  }, [title]);
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

/* ---------- primitives ---------- */

type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'dark';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  full,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  full?: boolean;
}) {
  const variants: Record<BtnVariant, string> = {
    primary: 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm',
    secondary: 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-300',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'text-brand-700 hover:bg-brand-50',
    dark: 'bg-gray-900 hover:bg-gray-800 text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-5 py-3 text-base rounded-xl',
    xl: 'px-6 py-4 text-lg rounded-2xl',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-100 shadow-card ${onClick ? 'cursor-pointer hover:border-brand-300 transition-colors' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = 'gray',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue' | 'purple';
  className?: string;
}) {
  const tones = {
    gray: 'bg-gray-100 text-gray-700',
    green: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function GradeBadge({ grade }: { grade: Grade }) {
  const tone = grade === 'A' ? 'green' : grade === 'B' ? 'blue' : 'gray';
  const star = grade === 'A' ? 3 : grade === 'B' ? 2 : 1;
  return (
    <Badge tone={tone}>
      {Array.from({ length: star }).map((_, i) => (
        <Star key={i} size={10} className="fill-current" />
      ))}
      Grade {grade}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: OrderStatus | ProductStatus }) {
  const map: Record<string, { tone: 'gray' | 'green' | 'amber' | 'red' | 'blue'; label: string }> = {
    available: { tone: 'green', label: 'Available' },
    sold: { tone: 'gray', label: 'Sold' },
    reserved: { tone: 'amber', label: 'Reserved' },
    confirmed: { tone: 'blue', label: 'Confirmed' },
    packed: { tone: 'purple', label: 'Packed' },
    'in-transit': { tone: 'amber', label: 'In Transit' },
    delivered: { tone: 'green', label: 'Delivered' },
    cancelled: { tone: 'red', label: 'Cancelled' },
  };
  const s = map[status] || map.available;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 placeholder:text-gray-400"
      {...props}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
      {...props}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
      {...props}
    />
  );
}

export function Field({
  label,
  children,
  hint,
  required,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
    </label>
  );
}

export function Stat({
  icon,
  label,
  value,
  sub,
  tone = 'green',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone?: 'green' | 'amber' | 'blue' | 'purple';
}) {
  const tones = {
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    blue: 'bg-blue-50 text-blue-700',
    purple: 'bg-purple-50 text-purple-700',
  };
  return (
    <Card className="p-4 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <div className="text-xs text-gray-500 font-medium truncate">{label}</div>
        <div className="text-lg font-bold text-gray-900 truncate">{value}</div>
        {sub && <div className="text-[11px] text-gray-400 truncate">{sub}</div>}
      </div>
    </Card>
  );
}

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: string;
  subtitle?: string;
  back?: string;
  actions?: React.ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div className="flex items-center gap-3 min-w-0">
        {back && (
          <button
            onClick={() => navigate(back)}
            className="w-10 h-10 shrink-0 rounded-xl border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50"
            aria-label="Back"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 truncate">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="flex items-center gap-1 text-xs text-gray-500 mb-3 flex-wrap">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight size={12} className="text-gray-400" />}
          {it.to ? (
            <Link to={it.to} className="hover:text-brand-700 font-medium">
              {it.label}
            </Link>
          ) : (
            <span className="text-gray-700 font-semibold">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-14 px-6">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">{desc}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
            active === t.id ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
          }`}
        >
          {t.label}
          {typeof t.count === 'number' && (
            <span className={`ml-1.5 text-xs ${active === t.id ? 'text-emerald-300' : 'text-gray-400'}`}>({t.count})</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc?: string;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-sm font-semibold text-gray-800">{label}</span>
        {desc && <span className="block text-xs text-gray-500">{desc}</span>}
      </span>
      <span
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${checked ? 'bg-brand-600' : 'bg-gray-300'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </span>
    </button>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
        active ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
      }`}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 max-h-[88vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-bold text-gray-900">{title}</h2>
      {action}
    </div>
  );
}

/* ---------- product image ---------- */

const GRADIENTS = [
  'from-emerald-100 to-green-200',
  'from-amber-100 to-orange-200',
  'from-lime-100 to-emerald-200',
  'from-rose-100 to-red-200',
  'from-sky-100 to-blue-200',
  'from-violet-100 to-purple-200',
  'from-yellow-100 to-amber-200',
  'from-teal-100 to-cyan-200',
];

export function ProductImage({
  emoji,
  image,
  seed,
  size = 'md',
  className = '',
}: {
  emoji: string;
  image?: string;
  seed: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const gradient = GRADIENTS[(seed.charCodeAt(0) + seed.length) % GRADIENTS.length];
  const sizes = {
    sm: 'w-12 h-12 text-2xl rounded-xl',
    md: 'w-20 h-20 text-4xl rounded-2xl',
    lg: 'h-40 text-6xl rounded-t-2xl w-full',
    xl: 'h-56 text-8xl rounded-t-2xl w-full',
  };
  if (image) {
    return (
      <img
        src={image}
        alt=""
        className={`${sizes[size]} object-cover ${className}`}
      />
    );
  }
  return (
    <div className={`${sizes[size]} bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 ${className}`}>
      <span>{emoji}</span>
    </div>
  );
}

/* ---------- speak ---------- */

export function SpeakButton({ text, label }: { text: string; label?: string }) {
  const { speak, t } = useI18n();
  return (
    <button
      onClick={() => speak(text)}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-100 text-amber-900 text-sm font-semibold hover:bg-amber-200"
    >
      <Volume2 size={16} />
      {label || t('listen')}
    </button>
  );
}

/* ---------- price chart (SVG) ---------- */

export function PriceChart({ data, height = 140, stroke = '#059669' }: { data: number[]; height?: number; stroke?: string }) {
  if (data.length < 2) return null;
  const w = 600;
  const h = height;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - 16 - ((v - min) / range) * (h - 32);
    return `${x},${y}`;
  });
  const area = `M0,${h} L${pts.join(' L')} L${w},${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <path d={area} fill={stroke} opacity="0.08" />
      <polyline points={pts.join(' ')} fill="none" stroke={stroke} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[pts.length - 1].split(',')[0]} cy={pts[pts.length - 1].split(',')[1]} r="5" fill={stroke} />
    </svg>
  );
}

export function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-emerald-400 min-h-[4px]"
            style={{ height: `${Math.max(6, (v / max) * 100)}%` }}
            title={fmtDate(String(v))}
          />
          <span className="text-[10px] text-gray-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- toaster ---------- */

export function Toaster() {
  const { state, dispatch } = useStore();
  useEffect(() => {
    if (state.toasts.length === 0) return;
  }, [state.toasts]);
  return (
    <div className="fixed bottom-24 sm:bottom-6 inset-x-0 z-[70] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {state.toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dispatch({ type: 'TOAST_REMOVE', id: t.id })}
          className={`pointer-events-auto max-w-md w-full sm:w-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-pop text-sm font-semibold animate-slide-up cursor-pointer ${
            t.type === 'error' ? 'bg-red-600 text-white' : t.type === 'info' ? 'bg-gray-900 text-white' : 'bg-emerald-600 text-white'
          }`}
        >
          {t.type === 'success' ? <CheckCircle size={18} /> : t.type === 'error' ? <AlertCircle size={18} /> : <Info size={18} />}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
