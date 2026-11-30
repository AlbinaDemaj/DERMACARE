import { FREE_SHIPPING_OVER, SHIPPING_FEE, clinic, products, promoCodes, quiz, team, treatments } from "../data/clinic";

export const money = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n || 0);
export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
  const c = typeof d === "string" ? parseIso(d) : new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
export const fmtDate = (d, o = { weekday: "short", day: "numeric", month: "short" }) => new Intl.DateTimeFormat("en-GB", o).format(typeof d === "string" ? parseIso(d) : new Date(d));
export const fmtLong = (d) => fmtDate(d, { weekday: "long", day: "numeric", month: "long" });
export const fmtDateTime = (d) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
export const fmtTime = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
export const fmtDuration = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}` : `${min} min`);

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (n = 6) => Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

export const byId = (list, id) => list.find((x) => x.id === id);
export const staff = (id) => byId(team, id);
export const shortName = (p) => (p?.name.startsWith("Dr.") ? `Dr. ${p.name.split(" ").pop()}` : p?.name.split(" ")[0] || "");

/* ---------- scheduling ---------- */

export const STEP = 30; // start times every half hour
export const LEAD_MINUTES = 60; // online bookings need an hour's notice

export const hoursOn = (dateIso) => clinic.hours[parseIso(dateIso).getDay()];
export const minutesOfDay = (d = new Date()) => d.getHours() * 60 + d.getMinutes();

/** Practitioners who can perform a treatment. */
export const qualified = (t) => team.filter((p) => p.skills.includes(t.category));

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Bookings made by phone and walk-ins that this demo doesn't store: a few
 * deterministic blocks per practitioner and day so calendars look lived-in.
 */
export function phoneBookings(pid, dateIso) {
  const hrs = hoursOn(dateIso);
  if (!hrs) return [];
  const [open, close] = hrs;
  let h = hash(pid + dateIso);
  const n = 1 + (h % 3);
  const out = [];
  for (let i = 0; i < n; i++) {
    h = hash(String(h) + i);
    const start = open * 60 + (h % ((close - open) * 2 - 2)) * 30;
    const len = [45, 60, 90][h % 3];
    if (!out.some(([s, e]) => start < e && start + len > s)) out.push([start, Math.min(start + len, close * 60)]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

export const LIVE = (a) => a.status !== "cancelled";

/** Busy intervals for a practitioner on a date (real appointments + phone bookings). */
export function busy(appointments, pid, dateIso, ignoreId) {
  const real = appointments.filter((a) => LIVE(a) && a.practitioner === pid && a.date === dateIso && a.id !== ignoreId).map((a) => [a.start, a.start + a.minutes]);
  return [...real, ...phoneBookings(pid, dateIso)];
}

/**
 * Start times on a date. Each time lists the practitioners free for the full
 * length of the appointment. `who` is a practitioner id or "any".
 */
export function slotsFor({ treatment, minutes, who = "any", dateIso, appointments, ignoreId, now = new Date() }) {
  const hrs = hoursOn(dateIso);
  if (!hrs) return [];
  const day = parseIso(dateIso).getDay();
  const pool = qualified(treatment).filter((p) => p.days.includes(day) && (who === "any" || p.id === who));
  const today = isoDate(now) === dateIso;
  if (dateIso < isoDate(now)) return [];
  const earliest = today ? minutesOfDay(now) + LEAD_MINUTES : 0;
  const out = [];
  for (let t = hrs[0] * 60; t + minutes <= hrs[1] * 60; t += STEP) {
    const free = pool.filter((p) => !busy(appointments, p.id, dateIso, ignoreId).some(([s, e]) => t < e && t + minutes > s)).map((p) => p.id);
    out.push({ start: t, free, available: t >= earliest && free.length > 0 });
  }
  return out;
}

/** The next `count` days the clinic is open, starting today. */
export function openDates(count = 28, now = new Date()) {
  const out = [];
  for (let i = 0; out.length < count && i < 60; i++) {
    const d = isoDate(addDays(now, i));
    if (hoursOn(d)) out.push(d);
  }
  return out;
}

export const startsAt = (a) => {
  const d = parseIso(a.date);
  d.setMinutes(a.start);
  return d;
};
export const hoursUntil = (a, now = new Date()) => (startsAt(a) - now) / 3600000;
export const isUpcoming = (a, now = new Date()) => LIVE(a) && a.status !== "completed" && a.status !== "no-show" && startsAt(a) > now;
export const isLate = (a) => hoursUntil(a) < clinic.lateCancelHours;

export const APPT_LABEL = { booked: "Confirmed", "checked-in": "Checked in", completed: "Completed", cancelled: "Cancelled", "no-show": "No-show" };
export const APPT_TONE = { booked: "blue", "checked-in": "peach", completed: "green", cancelled: "red", "no-show": "neutral" };

export const coursePrice = (t, n) => (n > 1 && t.course?.[n] ? Math.round(t.price * n * (1 - t.course[n] / 100)) : t.price * n);

export function icsFor(a) {
  const stamp = (min) => `${a.date.replace(/-/g, "")}T${pad(Math.floor(min / 60))}${pad(min % 60)}00`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dermacare//Booking//EN", "BEGIN:VEVENT",
    `UID:${a.id}@dermacare`, `DTSTART:${stamp(a.start)}`, `DTEND:${stamp(a.start + a.minutes)}`,
    `SUMMARY:${a.name} at Dermacare`, `LOCATION:${clinic.address}`,
    `DESCRIPTION:Booking ${a.id} with ${staff(a.practitioner)?.name}. Manage it in My visits.`,
    "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Dermacare appointment", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function download(name, text, type = "text/calendar") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const el = document.createElement("a");
  el.href = url;
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- shop ---------- */

export const applyPromo = (raw) => {
  const c = (raw || "").trim().toUpperCase();
  return promoCodes[c] ? { ok: true, code: c, ...promoCodes[c] } : { ok: false, error: "That code isn't valid." };
};

export function cartLines(cart) {
  return cart.map((l) => ({ ...byId(products, l.id), qty: l.qty })).filter((l) => l.name);
}

export function totals(lines, { method = "ship", promo = null, voucher = null } = {}) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = promo ? Math.round(subtotal * promo.percent) / 100 : 0;
  const shipping = method === "pickup" || subtotal - discount >= FREE_SHIPPING_OVER || !lines.length ? 0 : SHIPPING_FEE;
  const due = Math.round((subtotal - discount + shipping) * 100) / 100;
  const giftCard = voucher ? Math.min(voucher.balance, due) : 0;
  return { subtotal, discount, shipping, giftCard, total: Math.round((due - giftCard) * 100) / 100 };
}

export const ORDER_FLOW = { ship: ["received", "packed", "shipped", "delivered"], pickup: ["received", "packed", "ready", "collected"] };
export const ORDER_LABEL = { received: "Order received", packed: "Packed", shipped: "On its way", delivered: "Delivered", ready: "Ready to collect", collected: "Collected", cancelled: "Cancelled" };

export const voucherCode = () => `DC-${code(4)}-${code(4)}`;

/* ---------- skin quiz ---------- */

export function scoreQuiz(answers) {
  const pick = (qid) => {
    const q = quiz.find((x) => x.id === qid);
    const a = [].concat(answers[qid] || []);
    return q.options.filter((o) => a.includes(o.id));
  };
  const skin = pick("feel")[0]?.skin || "normal";
  const sensitive = Boolean(pick("react")[0]?.sensitive);
  const concernIds = pick("concerns").map((o) => o.concern);
  const sun = pick("sun")[0]?.sun ?? 1;
  const age = pick("age")[0]?.age ?? 1;
  const steps = pick("time")[0]?.steps ?? 4;
  const allConcerns = [...concernIds];
  if (sensitive && !allConcerns.includes("redness")) allConcerns.push("redness");
  if (skin === "dry" && !allConcerns.includes("dryness")) allConcerns.push("dryness");

  const recTreatments = treatments
    .filter((t) => t.category !== "consultation")
    .map((t) => {
      let s = 0;
      concernIds.forEach((c, i) => t.concerns.includes(c) && (s += 6 - i * 1.5));
      if (sensitive && ["laser", "advanced"].includes(t.category)) s -= 2.5;
      if (age >= 2 && t.concerns.includes("ageing")) s += 1.5;
      if (sun === 2 && t.concerns.includes("pigmentation")) s += 1;
      if (t.popular) s += 0.3;
      return { id: t.id, score: s };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.id);

  const has = (c) => allConcerns.includes(c);
  const cream = has("pigmentation") || has("dullness") ? "radianceglow" : "naturaglow";
  const am = ["gentle-cleanser", ...(steps > 3 && (has("pigmentation") || has("dullness") || has("ageing")) ? ["c-serum"] : []), cream, "spf50"];
  const pm = ["gentle-cleanser", "naturaglow"];
  const weekly = steps >= 6 ? [sensitive ? "sheet-masks" : "enzyme-peel", "jade-roller"] : steps > 3 ? [sensitive || skin === "dry" ? "sheet-masks" : "enzyme-peel"] : [];

  const tips = [];
  if (sun >= 1) tips.push("SPF 50 every morning is the single biggest thing you can do for your skin, rain or shine.");
  if (sensitive) tips.push("Introduce one new product at a time and patch test behind the ear for 48 hours.");
  if (has("acne")) tips.push("Change pillowcases twice a week and clean your phone screen daily.");
  if (skin === "dry") tips.push("Apply moisturiser to slightly damp skin to lock water in.");
  if (skin === "oily" || skin === "combination") tips.push("Oily skin still needs moisturiser: skipping it makes skin produce more oil.");
  if (age >= 2) tips.push("Collagen-building treatments work best as a course, so plan sessions 4 weeks apart.");

  return { skin, sensitive, concerns: concernIds, sun, age, steps, treatments: recTreatments, routine: { am, pm, weekly }, tips, at: Date.now() };
}

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v ?? "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."),
  card: (v) => {
    const d = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(d)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = Number(d[i]);
      if (dbl && (n *= 2) > 9) n -= 9;
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

export const cardMask = (k, v) => {
  if (k === "card") return v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  if (k === "expiry") return v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
  if (k === "cvc") return v.replace(/\D/g, "").slice(0, 4);
  return v;
};
