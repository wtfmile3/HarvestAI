# AgriBulk

B2B wholesale agricultural marketplace connecting farmers directly with wholesalers and traders. Farmers publish produce lots; traders buy **complete lots only** (100% of each listing — no partial orders).

## Tech stack

React 18 · TypeScript · Vite · React Router 6 · Tailwind CSS 3 · Lucide React · localStorage persistence (no backend)

## Setup

```bash
npm install
npm run dev        # dev server on http://localhost:5173
npm run build      # production build (tsc + vite)
npm run preview    # serve the production build
```

## Demo accounts

| Role | Phone | Access |
|------|-------|--------|
| Farmer | 9876543210 / 9876500001 | Demo Login button on `/farmer/login` |
| Trader | 9000000001 / 9000000002 | Demo Login button on `/trader/login` |

## Key routes

- `/` landing · `/demo` all-50-screens directory · `/select-role`
- Farmer app: `/farmer` + `/farmer/sell/:step`, `/farmer/products`, `/farmer/offers`, `/farmer/orders`, `/farmer/earnings`, `/farmer/language`
- Trader site: `/trader`, `/trader/marketplace`, `/trader/cart`, `/trader/checkout/*`, `/trader/orders`, `/trader/profile`

## Business rules

- Each listing = one indivisible lot. Quantity cannot be changed anywhere.
- `lot value = weightKg × ratePerKg`; checkout adds transport + platform charges.
- Successful checkout marks lots `sold` — they cannot be purchased again.
- All money in INR (`en-IN`), all weights normalized to kg.

See `docs/IMPLEMENTATION_STATUS.md` for the full 50-screen checklist and known limitations.
