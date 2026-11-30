import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { products, treatments } from "../data/clinic";
import { code } from "../lib/utils";

/*
 * Appointments, treatment courses, shop cart and orders, gift cards and the
 * skin-quiz profile, persisted to localStorage. The clinic dashboard reads the
 * same data, also across tabs.
 */

const KEY = "dermacare:v1";

const initial = () => ({
  appointments: [],
  courses: [],
  cart: [],
  orders: [],
  vouchers: [],
  quiz: null,
  messages: [],
  subscribers: [],
  notes: {}, // client email -> clinic notes
  edits: { treatments: {}, products: {} },
  profile: {},
});

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...initial(), ...saved, edits: { ...initial().edits, ...(saved.edits || {}) } };
  } catch {
    return initial();
  }
};

const stamp = (status) => ({ status, at: Date.now() });

function reducer(s, a) {
  switch (a.type) {
    case "hydrate":
      return a.state;

    case "appt/book": {
      const courses = a.course ? [a.course, ...s.courses] : s.courses;
      return { ...s, appointments: [a.appt, ...s.appointments], courses, profile: { ...s.profile, ...a.profile } };
    }
    case "appt/import":
      return { ...s, appointments: [...s.appointments, ...a.appts], courses: [...s.courses, ...(a.courses || [])] };
    case "appt/reschedule":
      return {
        ...s,
        appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, date: a.date, start: a.start, practitioner: a.practitioner, lateFee: x.lateFee || a.lateFee || 0, history: [...x.history, { status: "rescheduled", at: Date.now(), note: `${a.date} ${a.start}` }] } : x)),
      };
    case "appt/status":
      return {
        ...s,
        appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, status: a.status, lateFee: a.lateFee ?? x.lateFee ?? 0, history: [...x.history, stamp(a.status)] } : x)),
      };

    case "cart/add": {
      const found = s.cart.find((l) => l.id === a.id);
      return { ...s, cart: found ? s.cart.map((l) => (l.id === a.id ? { ...l, qty: Math.min(10, l.qty + (a.qty || 1)) } : l)) : [...s.cart, { id: a.id, qty: a.qty || 1 }] };
    }
    case "cart/addMany": {
      let cart = s.cart;
      a.ids.forEach((id) => {
        cart = cart.some((l) => l.id === id) ? cart : [...cart, { id, qty: 1 }];
      });
      return { ...s, cart };
    }
    case "cart/qty":
      return { ...s, cart: s.cart.map((l) => (l.id === a.id ? { ...l, qty: a.qty } : l)).filter((l) => l.qty > 0) };
    case "cart/remove":
      return { ...s, cart: s.cart.filter((l) => l.id !== a.id) };

    case "order/place": {
      const vouchers = a.order.voucher ? s.vouchers.map((v) => (v.code === a.order.voucher.code ? { ...v, balance: Math.round((v.balance - a.order.totals.giftCard) * 100) / 100, uses: [...(v.uses || []), { ref: a.order.id, amount: a.order.totals.giftCard, at: Date.now() }] } : v)) : s.vouchers;
      return { ...s, cart: [], orders: [a.order, ...s.orders], vouchers, profile: { ...s.profile, ...a.profile } };
    }
    case "order/import":
      return { ...s, orders: [...s.orders, ...a.orders] };
    case "order/status":
      return { ...s, orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: a.status, history: [...o.history, stamp(a.status)] } : o)) };

    case "voucher/buy":
      return { ...s, vouchers: [a.voucher, ...s.vouchers] };
    case "voucher/import":
      return { ...s, vouchers: [...s.vouchers, ...a.vouchers] };
    case "voucher/redeem":
      return { ...s, vouchers: s.vouchers.map((v) => (v.code === a.code ? { ...v, balance: Math.max(0, Math.round((v.balance - a.amount) * 100) / 100), uses: [...(v.uses || []), { ref: a.ref, amount: a.amount, at: Date.now() }] } : v)) };

    case "quiz/save":
      return { ...s, quiz: a.result };
    case "message":
      return { ...s, messages: [a.message, ...s.messages] };
    case "message/import":
      return { ...s, messages: [...s.messages, ...a.messages] };
    case "message/done":
      return { ...s, messages: s.messages.map((m) => (m.id === a.id ? { ...m, done: !m.done } : m)) };
    case "subscribe":
      return s.subscribers.includes(a.email) ? s : { ...s, subscribers: [a.email, ...s.subscribers] };
    case "note":
      return { ...s, notes: { ...s.notes, [a.email]: a.text } };

    case "edit/treatment":
      return { ...s, edits: { ...s.edits, treatments: { ...s.edits.treatments, [a.id]: { ...s.edits.treatments[a.id], ...a.patch } } } };
    case "edit/product":
      return { ...s, edits: { ...s.edits, products: { ...s.edits.products, [a.id]: { ...s.edits.products[a.id], ...a.patch } } } };
    case "profile":
      return { ...s, profile: { ...s.profile, ...a.profile } };
    case "reset":
      return initial();
    default:
      return s;
  }
}

const Ctx = createContext(null);
const ToastCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skip = useRef(false);
  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [state]);
  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY) return;
      skip.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  // Live menus with the clinic's edits (price changes, paused treatments, out of stock).
  const catalog = useMemo(
    () => ({
      treatments: treatments.map((t) => ({ ...t, ...(state.edits.treatments[t.id] || {}) })),
      products: products.map((p) => ({ ...p, ...(state.edits.products[p.id] || {}) })),
    }),
    [state.edits]
  );
  const value = useMemo(() => ({ state, dispatch, catalog }), [state, catalog]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const newRef = (p = "") => `${p}${code(6)}`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[95] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm shadow-lift ${t.tone === "error" ? "bg-clay text-white" : "bg-ink text-cream"}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
