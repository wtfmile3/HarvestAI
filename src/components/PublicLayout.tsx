import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, LayoutGrid, Wheat } from 'lucide-react';

export default function PublicLayout({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const links = [
    { to: '/about', label: 'About' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/contact', label: 'Contact' },
    { to: '/demo', label: 'All Screens', icon: true },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Wheat size={20} />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Agri<span className="text-brand-600">Bulk</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 ${isActive ? 'text-brand-700 bg-brand-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`
                }
              >
                {l.icon && <LayoutGrid size={14} />}
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/role-selection"
              className="ml-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
            >
              Get Started
            </Link>
          </nav>
          <button className="md:hidden w-10 h-10 flex items-center justify-center" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/role-selection"
              onClick={() => setOpen(false)}
              className="block text-center px-3 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold"
            >
              Get Started
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children ?? <Outlet />}
      </main>

      <footer className="bg-gray-900 text-gray-300 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <span className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
                <Wheat size={16} />
              </span>
              <span className="text-lg font-extrabold">AgriBulk</span>
            </div>
            <p className="text-sm text-gray-400">
              India's complete-lot marketplace. Farmers list, traders buy entire lots — fair prices, zero middlemen.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">For Farmers</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link className="hover:text-white" to="/farmer/login">Farmer Login</Link></li>
              <li><Link className="hover:text-white" to="/farmer/register">Create Account</Link></li>
              <li><Link className="hover:text-white" to="/farmer/dashboard">Farmer Dashboard</Link></li>
              <li><Link className="hover:text-white" to="/farmer/sell">Sell Produce</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">For Traders</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link className="hover:text-white" to="/trader/login">Trader Login</Link></li>
              <li><Link className="hover:text-white" to="/trader/verify">Business Verification</Link></li>
              <li><Link className="hover:text-white" to="/trader/marketplace">Marketplace</Link></li>
              <li><Link className="hover:text-white" to="/trader/contracts">Contract Farming</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Explore</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link className="hover:text-white" to="/demo">All 50 Screens</Link></li>
              <li><Link className="hover:text-white" to="/about">About Us</Link></li>
              <li><Link className="hover:text-white" to="/how-it-works">How It Works</Link></li>
              <li><Link className="hover:text-white" to="/contact">Contact</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-500">
          © 2026 AgriBulk Demo · Built for hackathon demonstration · Prices in INR (₹) · Simulated payments only
        </div>
      </footer>
    </div>
  );
}
