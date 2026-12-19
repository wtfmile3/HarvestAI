import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useStore } from './store'

/** Require any logged-in user */
export function RequireAuth({ children }: { children?: React.ReactNode }) {
  const { currentUser } = useStore()
  const loc = useLocation()
  if (!currentUser) return <Navigate to="/select-role" state={{ from: loc }} replace />
  return <>{children ?? <Outlet />}</>
}

export function RequireRole({ role, children }: { role: 'farmer' | 'trader'; children?: React.ReactNode }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/select-role" replace />
  if (currentUser.role !== role) return <Navigate to={currentUser.role === 'farmer' ? '/farmer' : '/trader'} replace />
  return <>{children ?? <Outlet />}</>
}

/** Demo guards: allow direct access for judges but still require login for protected areas */
export function DemoFarmer() {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/farmer/login" replace />
  if (currentUser.role !== 'farmer') return <Navigate to="/trader" replace />
  return <Outlet />
}

export function DemoTrader() {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/trader/login" replace />
  if (currentUser.role !== 'trader') return <Navigate to="/farmer" replace />
  return <Outlet />
}
