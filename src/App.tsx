import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './lib/store'
import { DemoFarmer, DemoTrader } from './lib/guards'
import { FarmerShell, TraderShell, PublicNav, PublicFooter } from './components/Layout'

import { Landing, About, HowItWorks, Contact, RoleSelect } from './pages/public'
import { FarmerLogin, FarmerOtp, FarmerRegister, TraderLogin, TraderOtp, TraderVerify } from './pages/auth'
import { SellFlow, ProductPublished } from './pages/farmerSell'
import {
  FarmerDashboard, MyProducts, ProductDetails, EditProduct, OffersList, OfferDetails,
  MyOrders, OrderDetails, DeliveryCoordination, Earnings, PaymentHistory,
  Notifications, FarmerProfile, LanguageSettings,
} from './pages/farmer'
import {
  TraderDashboard, Marketplace, Categories, SearchResults, Filters,
  TraderProductDetails, Cart, Checkout, DeliveryAddress, PaymentSelection,
  SimulatedPayment, OrderConfirmation, OrderHistory, OrderTracking, TraderProfile,
} from './pages/trader'
import { DemoExplorer, NotFound, TraderNotifications } from './pages/misc'

function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-bg flex flex-col"><PublicNav /><main className="flex-1">{children}</main><PublicFooter /></div>
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
          <Route path="/how-it-works" element={<PublicLayout><HowItWorks /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
          <Route path="/select-role" element={<PublicLayout><RoleSelect /></PublicLayout>} />
          <Route path="/demo" element={<DemoExplorer />} />

          {/* Auth */}
          <Route path="/farmer/login" element={<FarmerLogin />} />
          <Route path="/farmer/otp" element={<FarmerOtp />} />
          <Route path="/farmer/register" element={<FarmerRegister />} />
          <Route path="/trader/login" element={<TraderLogin />} />
          <Route path="/trader/otp" element={<TraderOtp />} />
          <Route path="/trader/verify" element={<TraderVerify />} />

          {/* Farmer app (25 screens) */}
          <Route element={<DemoFarmer />}>
            <Route element={<FarmerShell><Outlet2 /></FarmerShell>}>
              <Route path="/farmer" element={<FarmerDashboard />} />
              <Route path="/farmer/sell" element={<SellFlow />} />
              <Route path="/farmer/sell/:step" element={<SellFlow />} />
              <Route path="/farmer/published/:id" element={<ProductPublished />} />
              <Route path="/farmer/products" element={<MyProducts />} />
              <Route path="/farmer/products/:id" element={<ProductDetails />} />
              <Route path="/farmer/products/:id/edit" element={<EditProduct />} />
              <Route path="/farmer/offers" element={<OffersList />} />
              <Route path="/farmer/offers/:id" element={<OfferDetails />} />
              <Route path="/farmer/orders" element={<MyOrders />} />
              <Route path="/farmer/orders/:id" element={<OrderDetails />} />
              <Route path="/farmer/orders/:id/delivery" element={<DeliveryCoordination />} />
              <Route path="/farmer/earnings" element={<Earnings />} />
              <Route path="/farmer/earnings/payments" element={<PaymentHistory />} />
              <Route path="/farmer/notifications" element={<Notifications />} />
              <Route path="/farmer/profile" element={<FarmerProfile />} />
              <Route path="/farmer/language" element={<LanguageSettings />} />
            </Route>
          </Route>

          {/* Trader website (15 screens) */}
          <Route element={<DemoTrader />}>
            <Route element={<TraderShell><Outlet2 /></TraderShell>}>
              <Route path="/trader" element={<TraderDashboard />} />
              <Route path="/trader/marketplace" element={<Marketplace />} />
              <Route path="/trader/categories" element={<Categories />} />
              <Route path="/trader/search" element={<SearchResults />} />
              <Route path="/trader/filters" element={<Filters />} />
              <Route path="/trader/products/:id" element={<TraderProductDetails />} />
              <Route path="/trader/cart" element={<Cart />} />
              <Route path="/trader/checkout" element={<Checkout />} />
              <Route path="/trader/checkout/address" element={<DeliveryAddress />} />
              <Route path="/trader/checkout/payment" element={<PaymentSelection />} />
              <Route path="/trader/checkout/pay" element={<SimulatedPayment />} />
              <Route path="/trader/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/trader/orders" element={<OrderHistory />} />
              <Route path="/trader/orders/:id/track" element={<OrderTracking />} />
              <Route path="/trader/profile" element={<TraderProfile />} />
              <Route path="/trader/notifications" element={<TraderNotifications />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

import { Outlet } from 'react-router-dom'
function Outlet2() { return <Outlet /> }
