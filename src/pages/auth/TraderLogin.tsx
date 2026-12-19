import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, PlayCircle, Lock, User } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Field, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';

export default function TraderLogin() {
  usePageTitle('Trader Login');
  const navigate = useNavigate();
  const { loginDemoTrader, loginTrader, toast } = useStore();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const submit = () => {
    if (!phone.trim() || !password.trim()) {
      toast('Enter registered mobile and password', 'error');
      return;
    }
    loginTrader();
    navigate('/trader/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-100 to-stone-50">
      <div className="max-w-md w-full mx-auto px-4 py-10 flex-1 flex flex-col">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-xl bg-gray-900 text-white flex items-center justify-center"><Building2 size={18} /></span>
          <span className="text-lg font-extrabold">Agri<span className="text-brand-600">Bulk</span> <span className="text-xs text-gray-400 font-semibold">TRADER PORTAL</span></span>
        </Link>

        <Card className="p-6 shadow-pop">
          <span className="w-14 h-14 rounded-2xl bg-gray-900 text-white flex items-center justify-center mb-4"><Building2 size={24} /></span>
          <h1 className="text-2xl font-extrabold">Trader Login</h1>
          <p className="text-sm text-gray-500 mt-1.5 mb-6">
            Wholesale buying of complete farm lots. GST-verified businesses only.
          </p>

          <div className="space-y-4">
            <Field label="Registered Mobile" required>
              <div className="flex">
                <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-gray-300 bg-stone-50 text-sm font-bold text-gray-600">+91</span>
                <Input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98450 12345"
                  className="rounded-l-none"
                />
              </div>
            </Field>
            <Field label="Password" required>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={(e) => e.key === 'Enter' && submit()} />
            </Field>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-emerald-600" /> Remember me
              </label>
              <button onClick={() => toast('Password reset link sent (demo)', 'info')} className="font-semibold text-brand-700">
                Forgot password?
              </button>
            </div>

            <Button size="xl" full onClick={submit}>
              <User size={18} /> Login to Portal <ArrowRight size={18} />
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-semibold">OR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <Button
              size="xl"
              variant="secondary"
              full
              onClick={() => {
                loginDemoTrader();
                navigate('/trader/dashboard');
              }}
            >
              <PlayCircle size={20} /> Demo Login — Kumar Wholesale Traders
            </Button>
          </div>
        </Card>

        <div className="flex items-center justify-center gap-2 mt-6">
          <Lock size={13} className="text-gray-400" />
          <span className="text-xs text-gray-500">Your GSTIN and purchases stay confidential</span>
        </div>
        <p className="text-center text-sm text-gray-600 mt-4">
          New business? <Link to="/trader/verify" className="font-bold text-brand-700">Verify & create account</Link>
        </p>
        <Link to="/role-selection" className="text-center text-xs text-gray-400 mt-3">← Choose a different role</Link>
      </div>
    </div>
  );
}
