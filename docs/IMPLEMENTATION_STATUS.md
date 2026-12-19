# AgriBulk — Implementation Status

B2B wholesale agricultural marketplace: farmers publish produce lots, traders buy complete lots.

Stack: React 18 + TypeScript + Vite + React Router 6 + Tailwind CSS 3 + Lucide React. No backend — all state persists in `localStorage` (`agribulk-state-v1`).

## Screen status (50 screens)

### Public website (01–05)
| # | Screen | Status | Route |
|---|--------|--------|-------|
| 01 | Landing page | Tested | `/` |
| 02 | About | Tested | `/about` |
| 03 | How It Works | Tested | `/how-it-works` |
| 04 | Contact & Help | Tested | `/contact` |
| 05 | Role Selection | Tested | `/select-role` |

### Authentication & onboarding (06–10)
| # | Screen | Status | Route |
|---|--------|--------|-------|
| 06 | Farmer Login (OTP) | Tested | `/farmer/login` |
| 07 | Farmer OTP Verification | Tested | `/farmer/otp?phone=` (+ `/trader/otp`) |
| 08 | Farmer Registration | Tested | `/farmer/register` |
| 09 | Trader Login | Tested | `/trader/login` |
| 10 | Trader Business Verification | Tested | `/trader/verify` |

### Farmer application (11–35)
| # | Screen | Status | Route |
|---|--------|--------|-------|
| 11 | Farmer Dashboard | Tested | `/farmer` |
| 12 | Select Produce Category | Tested | `/farmer/sell/category` |
| 13 | Select Product | Tested | `/farmer/sell/product` |
| 14 | Upload Product Photo | Completed | `/farmer/sell/photo` |
| 15 | Enter Available Weight | Tested | `/farmer/sell/weight` |
| 16 | Enter Selling Price | Tested | `/farmer/sell/price` |
| 17 | Select Quality & Grade | Tested | `/farmer/sell/grade` |
| 18 | Harvest Date & Details | Tested | `/farmer/sell/harvest` |
| 19 | Farm Location | Tested | `/farmer/sell/location` |
| 20 | Review Product Listing | Tested | `/farmer/sell/review` |
| 21 | Product Published | Completed | `/farmer/published/:id` |
| 22 | My Products | Tested | `/farmer/products` |
| 23 | Product Details | Tested | `/farmer/products/:id` |
| 24 | Edit Product | Tested | `/farmer/products/:id/edit` |
| 25 | Received Trader Offers | Tested | `/farmer/offers` |
| 26 | Trader Offer Details | Completed | `/farmer/offers/:id` |
| 27 | Accept or Reject Offer | Tested | `/farmer/offers/:id` |
| 28 | Farmer Order Management | Tested | `/farmer/orders` |
| 29 | Order Details | Tested | `/farmer/orders/:id` |
| 30 | Delivery Coordination | Completed | `/farmer/orders/:id/delivery` |
| 31 | Earnings Dashboard | Completed | `/farmer/earnings` |
| 32 | Payment History | Completed | `/farmer/earnings/payments` |
| 33 | Notifications | Tested | `/farmer/notifications` |
| 34 | Farmer Profile | Tested | `/farmer/profile` |
| 35 | Language & Accessibility | Tested | `/farmer/language` |

### Trader website (36–50)
| # | Screen | Status | Route |
|---|--------|--------|-------|
| 36 | Trader Dashboard | Tested | `/trader` |
| 37 | Wholesale Marketplace | Tested | `/trader/marketplace` |
| 38 | Product Categories | Tested | `/trader/categories` |
| 39 | Search Results | Tested | `/trader/search?q=` |
| 40 | Filters & Sorting | Tested | `/trader/filters` |
| 41 | Product Details | Tested | `/trader/products/:id` |
| 42 | Shopping Cart | Tested | `/trader/cart` |
| 43 | Checkout | Tested | `/trader/checkout` |
| 44 | Delivery Address | Tested | `/trader/checkout/address` |
| 45 | Payment Selection | Tested | `/trader/checkout/payment` |
| 46 | Simulated Payment | Tested | `/trader/checkout/pay` |
| 47 | Order Confirmation | Tested | `/trader/order-confirmation` |
| 48 | Order History | Tested | `/trader/orders` |
| 49 | Order Tracking | Completed | `/trader/orders/:id/track` |
| 50 | Trader Profile & Settings | Tested | `/trader/profile` |

Status legend: **Tested** = exercised in browser during verification; **Completed** = implemented and build-verified but not individually click-tested; **Partially completed** = none remaining; **Not started** = none remaining.

## Checklist

- [x] Router — all 50 routes registered in `src/App.tsx`
- [x] Authentication guards — `DemoFarmer` / `DemoTrader` role guards in `src/lib/guards.tsx`
- [x] Demo screen directory — `/demo` lists all 50 screens grouped Public/Auth/Farmer/Trader
- [x] 404 page — catch-all route renders `NotFound`
- [x] INR formatting — `src/lib/currency.ts` uses `Intl.NumberFormat('en-IN', {currency:'INR'})` → ₹1,25,000
- [x] Pricing calculations — centralized in `src/lib/weight.ts` (`lotValue`) + store checkout
- [x] Cart and checkout — complete lots only; partial quantities impossible
- [x] Simulated payment — clearly labelled, no real charges
- [x] Responsive layouts — mobile-first farmer app, desktop trader site
- [x] Production build — `npm run build` passes (tsc + vite)
- [x] Browser verification — landing, farmer login, sell wizard, trader login, marketplace, cart, checkout, payment, order confirmation, farmer order history, 404, demo directory, language switch all verified

## Business rules implemented

- **100% lot purchase**: listings have fixed `weightKg`; cart stores listing IDs only; no quantity selectors anywhere.
- **Single purchase**: checkout marks listings `sold`; marketplace hides non-available lots; sold lots cannot be re-added.
- **Independent lots**: each listing is its own lot; multiple lots can be carted together.
- **Weight normalization**: kg / quintal (×100) / tonne (×1000) → kg via `toKg()`.
- **Pricing**: `total = weightKg × ratePerKg`; checkout adds transport (₹1,500/lot, capped ₹5,000) + platform charges (₹500).
- **Offers**: traders can offer per-kg price on product details; farmer accepts/rejects; acceptance creates an order and marks the lot sold.

## Known limitations

- No real backend: state lives in `localStorage` per-browser. No cross-user realtime sync — farmer and trader must use the same browser profile to see each other's updates. Concurrency (two traders buying the same lot simultaneously) is not atomic; documented as demo limitation.
- Phone auth uses Firebase Phone Authentication (real SMS OTP); requires `VITE_FIREBASE_*` env vars — see `docs/AUTHENTICATION.md`. Without config, Demo Login still works.
- Payments are simulated.
- Voice guidance uses browser SpeechSynthesis (best effort).
- Telugu/Kannada/Malayalam/Bengali dictionaries currently fall back to English strings; Tamil and Hindi are translated.

## Demo accounts

- Farmer: phone `9876543210` (Rajesh Farms) or `9876500001` (Meena Vegetables) — or "Demo Login" button.
- Trader: phone `9000000001` (Kolkata Wholesale Traders, verified) or `9000000002` — or "Demo Login" button.

## Reset demo data

Run in browser console: `localStorage.removeItem('agribulk-state-v1'); location.reload()`
