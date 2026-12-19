import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type {
  AppState,
  Conversation,
  Farmer,
  Lang,
  Notification,
  Offer,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Role,
  Settings,
  Toast,
  Trader,
} from './types';
import { seedState, DEMO_FARMER, DEMO_TRADER } from './seed';
import { uid } from './format';

const STORAGE_KEY = 'agribulk-state-v3';

type Action =
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'AUTH'; role: Role; farmerId?: string; traderId?: string }
  | { type: 'LOGOUT' }
  | { type: 'LANG'; lang: Lang }
  | { type: 'SETTINGS'; patch: Partial<Settings> }
  | { type: 'FARMER_UPDATE'; farmer: Farmer }
  | { type: 'TRADER_UPDATE'; trader: Trader }
  | { type: 'PRODUCT_ADD'; product: Product }
  | { type: 'PRODUCT_UPDATE'; id: string; patch: Partial<Product> }
  | { type: 'PRODUCT_DELETE'; id: string }
  | { type: 'CART_ADD'; id: string }
  | { type: 'CART_REMOVE'; id: string }
  | { type: 'CART_CLEAR' }
  | { type: 'ORDER_ADD'; order: Order }
  | { type: 'ORDER_STATUS'; id: string; status: OrderStatus }
  | { type: 'OFFER_ADD'; offer: Offer }
  | { type: 'OFFER_STATUS'; id: string; status: Offer['status'] }
  | { type: 'NOTIF_ADD'; notif: Notification }
  | { type: 'NOTIF_READ'; id: string }
  | { type: 'NOTIF_READ_ALL'; audience: Role }
  | { type: 'TXN_ADD'; orderId?: string; t: 'credit' | 'debit'; amount: number; label: string; method?: string }
  | { type: 'BALANCE'; delta: number }
  | { type: 'CREDIT'; amount: number }
  | { type: 'WATCH_TOGGLE'; id: string }
  | { type: 'REMINDER_ADD'; reminder: AppState['reminders'][number] }
  | { type: 'REMINDER_DELETE'; id: string }
  | { type: 'TRANSPORT_ADD'; booking: AppState['transportBookings'][number] }
  | { type: 'STORAGE_ADD'; booking: AppState['storageBookings'][number] }
  | { type: 'CONTRACT_ADD'; contract: AppState['contracts'][number] }
  | { type: 'MSG_SEND'; convId: string; text: string; reply: string }
  | { type: 'CONV_READ'; id: string }
  | { type: 'TOAST_ADD'; toast: Toast }
  | { type: 'TOAST_REMOVE'; id: string }
  | { type: 'RESET' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;
    case 'AUTH':
      return {
        ...state,
        auth: {
          role: action.role,
          farmerId: action.role === 'farmer' ? action.farmerId || 'f-demo' : null,
          traderId: action.role === 'trader' ? action.traderId || 't-demo' : null,
        },
      };
    case 'LOGOUT':
      return { ...state, auth: { role: null, farmerId: null, traderId: null } };
    case 'LANG':
      return { ...state, language: action.lang };
    case 'SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'FARMER_UPDATE':
      return { ...state, farmers: state.farmers.map((f) => (f.id === action.farmer.id ? action.farmer : f)) };
    case 'TRADER_UPDATE':
      return { ...state, traders: state.traders.map((t) => (t.id === action.trader.id ? action.trader : t)) };
    case 'PRODUCT_ADD':
      return { ...state, products: [action.product, ...state.products] };
    case 'PRODUCT_UPDATE':
      return {
        ...state,
        products: state.products.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)),
      };
    case 'PRODUCT_DELETE':
      return { ...state, products: state.products.filter((p) => p.id !== action.id), cart: state.cart.filter((c) => c !== action.id) };
    case 'CART_ADD':
      return state.cart.includes(action.id) ? state : { ...state, cart: [...state.cart, action.id] };
    case 'CART_REMOVE':
      return { ...state, cart: state.cart.filter((c) => c !== action.id) };
    case 'CART_CLEAR':
      return { ...state, cart: [] };
    case 'ORDER_ADD': {
      const soldIds = action.order.items.map((i) => i.productId);
      return {
        ...state,
        orders: [action.order, ...state.orders],
        products: state.products.map((p) => (soldIds.includes(p.id) ? { ...p, status: 'sold' } : p)),
        cart: state.cart.filter((c) => !soldIds.includes(c)),
        seq: state.seq + 1,
      };
    }
    case 'ORDER_STATUS': {
      const order = state.orders.find((o) => o.id === action.id);
      if (!order) return state;
      const steps = order.timeline.map((s) =>
        s.label.toLowerCase().includes(action.status.replace('-', ' ')) ? { ...s, done: true, at: new Date().toISOString() } : s,
      );
      return { ...state, orders: state.orders.map((o) => (o.id === action.id ? { ...o, status: action.status, timeline: steps } : o)) };
    }
    case 'OFFER_ADD':
      return { ...state, offers: [action.offer, ...state.offers] };
    case 'OFFER_STATUS':
      return { ...state, offers: state.offers.map((o) => (o.id === action.id ? { ...o, status: action.status } : o)) };
    case 'NOTIF_ADD':
      return { ...state, notifications: [action.notif, ...state.notifications] };
    case 'NOTIF_READ':
      return { ...state, notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)) };
    case 'NOTIF_READ_ALL':
      return { ...state, notifications: state.notifications.map((n) => (n.audience === action.audience ? { ...n, read: true } : n)) };
    case 'TXN_ADD':
      return {
        ...state,
        transactions: [
          { id: uid(), orderId: action.orderId, type: action.t, amount: action.amount, label: action.label, method: action.method, createdAt: new Date().toISOString() },
          ...state.transactions,
        ],
      };
    case 'BALANCE':
      return { ...state, balance: Math.max(0, state.balance + action.delta) };
    case 'CREDIT':
      return { ...state, creditUsed: Math.max(0, state.creditUsed + action.amount) };
    case 'WATCH_TOGGLE':
      return {
        ...state,
        watchlist: state.watchlist.includes(action.id)
          ? state.watchlist.filter((w) => w !== action.id)
          : [...state.watchlist, action.id],
      };
    case 'REMINDER_ADD':
      return { ...state, reminders: [...state.reminders, action.reminder] };
    case 'REMINDER_DELETE':
      return { ...state, reminders: state.reminders.filter((r) => r.id !== action.id) };
    case 'TRANSPORT_ADD':
      return { ...state, transportBookings: [action.booking, ...state.transportBookings] };
    case 'STORAGE_ADD':
      return { ...state, storageBookings: [action.booking, ...state.storageBookings] };
    case 'CONTRACT_ADD':
      return { ...state, contracts: [action.contract, ...state.contracts] };
    case 'MSG_SEND':
      return {
        ...state,
        conversations: state.conversations.map((c: Conversation) =>
          c.id === action.convId
            ? {
                ...c,
                unread: 0,
                messages: [
                  ...c.messages,
                  { from: 'me' as const, text: action.text, at: new Date().toISOString() },
                  { from: 'them' as const, text: action.reply, at: new Date(Date.now() + 1200).toISOString() },
                ],
              }
            : c,
        ),
      };
    case 'CONV_READ':
      return { ...state, conversations: state.conversations.map((c) => (c.id === action.id ? { ...c, unread: 0 } : c)) };
    case 'TOAST_ADD':
      return { ...state, toasts: [...state.toasts.slice(-2), action.toast] };
    case 'TOAST_REMOVE':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
    case 'RESET':
      return seedState();
    default:
      return state;
  }
}

export interface PlaceOrderInput {
  method: Order['paymentMethod'];
  address: string;
  slot: string;
}

export interface StoreApi {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  farmer: Farmer | null;
  trader: Trader | null;
  toast: (msg: string, type?: Toast['type']) => void;
  loginDemoFarmer: () => void;
  loginDemoTrader: () => void;
  loginFarmerPhone: (phone: string) => void;
  loginTrader: () => void;
  registerFarmer: (data: { name: string; phone: string; village: string; district: string; state: string; landAcres: number; crops: string[] }) => void;
  logout: () => void;
  setLang: (l: Lang) => void;
  setSettings: (patch: Partial<Settings>) => void;
  addProduct: (input: Omit<Product, 'id' | 'createdAt' | 'status' | 'views' | 'farmerId' | 'farmerName'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  cartProducts: Product[];
  cartTotals: { subtotal: number; platformFee: number; deliveryFee: number; total: number; count: number };
  placeOrder: (input: PlaceOrderInput) => Order | null;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  acceptOffer: (id: string) => void;
  declineOffer: (id: string) => void;
  makeOffer: (input: { productId: string; offerPrice: number; message: string }) => void;
  toggleWatchlist: (id: string) => void;
  markAllRead: (audience: Role) => void;
  markRead: (id: string) => void;
  withdraw: (amount: number) => boolean;
  addReminder: (title: string, date: string, type: AppState['reminders'][number]['type']) => void;
  deleteReminder: (id: string) => void;
  bookTransport: (input: { vehicle: string; from: string; to: string; distanceKm: number; cost: number }) => void;
  bookStorage: (input: { facility: string; location: string; qtyTonnes: number; weeks: number; cost: number }) => void;
  createContract: (input: { crop: string; emoji: string; qtyTonnes: number; pricePerKg: number; durationMonths: number }) => void;
  sendMessage: (convId: string, text: string) => void;
  markConvRead: (id: string) => void;
  resetDemo: () => void;
}

const Ctx = createContext<StoreApi | null>(null);

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 3) {
        return { ...parsed, toasts: [] };
      }
    }
  } catch {
    /* corrupted storage — reseed */
  }
  return seedState();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as AppState, load);

  useEffect(() => {
    try {
      const { toasts, ...rest } = state;
      void toasts;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    } catch {
      /* storage full */
    }
  }, [state]);

  const api = useMemo<StoreApi>(() => {
    const farmer = state.auth.farmerId
      ? state.farmers.find((f) => f.id === state.auth.farmerId) || null
      : null;
    const trader = state.auth.traderId
      ? state.traders.find((t) => t.id === state.auth.traderId) || null
      : null;

    const toast = (msg: string, type: Toast['type'] = 'success') => {
      const id = uid();
      dispatch({ type: 'TOAST_ADD', toast: { id, msg, type } });
      setTimeout(() => dispatch({ type: 'TOAST_REMOVE', id }), 3200);
    };

    const notify = (audience: Role, title: string, body: string, type: Notification['type']) => {
      dispatch({
        type: 'NOTIF_ADD',
        notif: { id: uid(), audience, title, body, type, read: false, createdAt: new Date().toISOString() },
      });
    };

    const cartProducts = state.cart
      .map((id) => state.products.find((p) => p.id === id))
      .filter((p): p is Product => !!p && p.status === 'available');

    const subtotal = cartProducts.reduce((s, p) => s + p.qtyKg * p.pricePerKg, 0);
    const platformFee = Math.round(subtotal * 0.015);
    const deliveryFee = subtotal === 0 ? 0 : subtotal >= 10000 ? 0 : 1500;
    const cartTotals = { subtotal, platformFee, deliveryFee, total: subtotal + platformFee + deliveryFee, count: cartProducts.length };

    const placeOrder = (input: PlaceOrderInput): Order | null => {
      if (cartProducts.length === 0) return null;
      const items: OrderItem[] = cartProducts.map((p) => ({
        productId: p.id,
        name: p.name,
        emoji: p.emoji,
        grade: p.grade,
        qtyKg: p.qtyKg,
        pricePerKg: p.pricePerKg,
        farmerId: p.farmerId,
        farmerName: p.farmerName,
        location: p.location,
        image: p.image,
      }));
      const order: Order = {
        id: uid(),
        code: `ORD-${state.seq}`,
        traderId: state.auth.traderId || 't-demo',
        traderName: trader?.businessName || 'Kumar Wholesale Traders',
        items,
        subtotal: cartTotals.subtotal,
        platformFee: cartTotals.platformFee,
        deliveryFee: cartTotals.deliveryFee,
        total: cartTotals.total,
        paymentMethod: input.method,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        deliveryAddress: input.address,
        slot: input.slot,
        otp: String(1000 + Math.floor(Math.random() * 9000)),
        timeline: [
          { label: 'Order placed', at: new Date().toISOString(), done: true },
          { label: 'Farmer confirmed', done: false },
          { label: 'Packed & picked up', done: false },
          { label: 'In transit', done: false },
          { label: 'Delivered', done: false },
        ],
      };
      dispatch({ type: 'ORDER_ADD', order });
      if (input.method === 'credit') dispatch({ type: 'CREDIT', amount: cartTotals.total });
      // Credit demo farmer for their own lots sold
      const myEarnings = items
        .filter((i) => i.farmerId === 'f-demo')
        .reduce((s, i) => s + i.qtyKg * i.pricePerKg, 0);
      if (myEarnings > 0) {
        dispatch({ type: 'BALANCE', delta: myEarnings });
        dispatch({ type: 'TXN_ADD', orderId: order.code, t: 'credit', amount: myEarnings, label: `Order ${order.code} — lot sold`, method: 'AgriBulk escrow' });
        notify('farmer', `Lot sold! ${order.code}`, `Your produce was purchased by ${order.traderName}. ₹${myEarnings.toLocaleString('en-IN')} credited.`, 'payment');
      }
      notify('trader', 'Order confirmed', `${order.code} for ${items.length} lot(s) placed successfully.`, 'order');
      return order;
    };

    return {
      state,
      dispatch,
      farmer,
      trader,
      toast,
      loginDemoFarmer: () => {
        dispatch({ type: 'AUTH', role: 'farmer', farmerId: DEMO_FARMER.id });
        toast('Welcome back, Ramesh! Demo farmer logged in.');
      },
      loginDemoTrader: () => {
        dispatch({ type: 'AUTH', role: 'trader', traderId: DEMO_TRADER.id });
        toast('Welcome back! Demo trader logged in.');
      },
      loginFarmerPhone: (phone: string) => {
        const existing = state.farmers.find((f) => f.phone === phone);
        dispatch({ type: 'AUTH', role: 'farmer', farmerId: existing ? existing.id : DEMO_FARMER.id });
        toast('Logged in successfully');
      },
      loginTrader: () => {
        dispatch({ type: 'AUTH', role: 'trader', traderId: DEMO_TRADER.id });
        toast('Logged in successfully');
      },
      registerFarmer: (data) => {
        const nf: Farmer = {
          ...DEMO_FARMER,
          id: uid(),
          name: data.name,
          phone: data.phone,
          village: data.village,
          district: data.district,
          state: data.state,
          landAcres: data.landAcres,
          crops: data.crops,
          rating: 4.5,
          memberSince: String(new Date().getFullYear()),
        };
        dispatch({ type: 'FARMER_UPDATE', farmer: nf });
        dispatch({ type: 'AUTH', role: 'farmer', farmerId: nf.id });
        toast(`Welcome to AgriBulk, ${data.name.split(' ')[0]}!`);
      },
      logout: () => dispatch({ type: 'LOGOUT' }),
      setLang: (l) => dispatch({ type: 'LANG', lang: l }),
      setSettings: (patch) => dispatch({ type: 'SETTINGS', patch }),
      addProduct: (input) => {
        const f = farmer || DEMO_FARMER;
        const product: Product = {
          ...input,
          id: uid(),
          createdAt: new Date().toISOString(),
          status: 'available',
          views: 0,
          farmerId: 'f-demo',
          farmerName: f.name,
        };
        dispatch({ type: 'PRODUCT_ADD', product });
        notify('trader', 'New lot listed', `${product.name}, ${product.qtyKg} kg @ ₹${product.pricePerKg}/kg from ${product.location}.`, 'system');
        return product;
      },
      updateProduct: (id, patch) => dispatch({ type: 'PRODUCT_UPDATE', id, patch }),
      deleteProduct: (id) => dispatch({ type: 'PRODUCT_DELETE', id }),
      addToCart: (id) => dispatch({ type: 'CART_ADD', id }),
      removeFromCart: (id) => dispatch({ type: 'CART_REMOVE', id }),
      cartProducts,
      cartTotals,
      placeOrder,
      setOrderStatus: (id, status) => dispatch({ type: 'ORDER_STATUS', id, status }),
      acceptOffer: (id) => {
        const offer = state.offers.find((o) => o.id === id);
        if (!offer) return;
        dispatch({ type: 'OFFER_STATUS', id, status: 'accepted' });
        notify('trader', 'Offer accepted!', `${offer.traderName.split(' ')[0]}'s offer on ${offer.productName} was accepted. Complete purchase from My Offers.`, 'offer');
        toast('Offer accepted. The buyer has been notified.');
      },
      declineOffer: (id) => {
        dispatch({ type: 'OFFER_STATUS', id, status: 'declined' });
        toast('Offer declined', 'info');
      },
      makeOffer: (input) => {
        const p = state.products.find((x) => x.id === input.productId);
        if (!p) return;
        const offer: Offer = {
          id: uid(),
          productId: p.id,
          productName: p.name,
          emoji: p.emoji,
          qtyKg: p.qtyKg,
          listPrice: p.pricePerKg,
          offerPrice: input.offerPrice,
          traderId: state.auth.traderId || 't-demo',
          traderName: trader?.businessName || 'Kumar Wholesale Traders',
          message: input.message,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: 'OFFER_ADD', offer });
        notify('farmer', `New offer on ${p.name}`, `${offer.traderName} offered ₹${offer.offerPrice}/kg for ${offer.qtyKg} kg.`, 'offer');
        toast('Offer sent to farmer');
      },
      toggleWatchlist: (id) => dispatch({ type: 'WATCH_TOGGLE', id }),
      markAllRead: (audience) => dispatch({ type: 'NOTIF_READ_ALL', audience }),
      markRead: (id) => dispatch({ type: 'NOTIF_READ', id }),
      withdraw: (amount) => {
        if (amount <= 0 || amount > state.balance) return false;
        dispatch({ type: 'BALANCE', delta: -amount });
        dispatch({ type: 'TXN_ADD', t: 'debit', amount, label: 'Withdrawal to bank XXXX 4421', method: 'Bank transfer (IMPS)' });
        notify('farmer', 'Withdrawal successful', `₹${amount.toLocaleString('en-IN')} sent to your bank. Usually arrives within 30 minutes.`, 'payment');
        return true;
      },
      addReminder: (title, date, type) => {
        dispatch({ type: 'REMINDER_ADD', reminder: { id: uid(), title, date, type } });
        toast('Reminder added');
      },
      deleteReminder: (id) => dispatch({ type: 'REMINDER_DELETE', id }),
      bookTransport: (input) => {
        dispatch({
          type: 'TRANSPORT_ADD',
          booking: {
            id: uid(),
            vehicle: input.vehicle,
            from: input.from,
            to: input.to,
            distanceKm: input.distanceKm,
            cost: input.cost,
            status: 'scheduled',
            date: new Date().toISOString(),
            driver: 'Assigned 1 hour before pickup',
          },
        });
        toast('Transport booked. Driver details coming soon.');
      },
      bookStorage: (input) => {
        dispatch({
          type: 'STORAGE_ADD',
          booking: {
            id: uid(),
            facility: input.facility,
            location: input.location,
            qtyTonnes: input.qtyTonnes,
            weeks: input.weeks,
            cost: input.cost,
            status: 'booked',
            date: new Date().toISOString(),
          },
        });
        toast('Cold storage booked');
      },
      createContract: (input) => {
        dispatch({
          type: 'CONTRACT_ADD',
          contract: {
            id: uid(),
            crop: input.crop,
            emoji: input.emoji,
            qtyTonnes: input.qtyTonnes,
            pricePerKg: input.pricePerKg,
            durationMonths: input.durationMonths,
            traderName: trader?.businessName || 'Kumar Wholesale Traders',
            status: 'matching',
            createdAt: new Date().toISOString(),
          },
        });
        toast('Contract request created. We are matching farmers.');
      },
      sendMessage: (convId, text) => {
        const replies = [
          'Noted sir. We will confirm by this evening.',
          'Ok, we can do that. Sending updated offer now.',
          'Thank you! Our truck will reach your village on time.',
          'Sure, please share the grade photos on WhatsApp too.',
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        dispatch({ type: 'MSG_SEND', convId, text, reply });
      },
      markConvRead: (id) => dispatch({ type: 'CONV_READ', id }),
      resetDemo: () => {
        localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: 'RESET' });
        toast('Demo data reset', 'info');
      },
    };
  }, [state]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
