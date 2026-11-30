import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Menu as MenuIcon, X, Trash2, Truck, Star, CalendarHeart, ArrowRight, Clock, Phone, MapPin, Sparkles, ArrowUpRight } from "lucide-react";
import { Button, Drawer, Empty, QtyStepper } from "./ui";
import { useStore, useToast } from "../store/store";
import { FREE_SHIPPING_OVER, clinic } from "../data/clinic";
import { cartLines, fmtDuration, hoursOn, isUpcoming, isoDate, money, validators } from "../lib/utils";

export function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 leading-none" aria-label="Dermacare home">
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="18" fill={light ? "#FBF7F2" : "#1D2A28"} />
        <path d="M32 13c7 9 13 15 13 23a13 13 0 0 1-26 0c0-8 6-14 13-23z" fill="#F2B48C" />
        <path d="M32 26v24" stroke={light ? "#FBF7F2" : "#1D2A28"} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span>
        <span className={`block whitespace-nowrap font-display text-[22px] font-medium tracking-tight ${light ? "text-cream" : "text-ink"}`}>Dermacare</span>
        <span className={`block whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.32em] ${light ? "text-cream/55" : "text-muted"}`}>Skin clinic · Prizren</span>
      </span>
    </Link>
  );
}

export function Avatar({ person, size = "md" }) {
  const s = size === "lg" ? "h-20 w-20 text-2xl" : size === "sm" ? "h-8 w-8 text-xs" : "h-12 w-12 text-base";
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full font-display font-medium text-ink ${s}`} style={{ background: person?.tone || "#E7DCD0" }} aria-hidden="true">
      {person?.initials || "?"}
    </span>
  );
}

export function Stars({ value, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} className={n <= Math.round(value) ? "fill-peach text-peach" : "text-mist"} />)}
    </span>
  );
}

/* ---------- cards ---------- */

export function TreatmentCard({ t, compact }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/treatments/${t.id}`} className="relative block overflow-hidden">
        <img src={t.image} alt="" loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-105 ${compact ? "aspect-[16/10]" : "aspect-[4/3]"}`} />
        {t.popular && <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold">Most booked</span>}
        {t.disabled && <span className="absolute inset-x-3 bottom-3 rounded-full bg-ink/85 py-2 text-center text-sm text-cream">Not bookable online right now</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/treatments/${t.id}`} className="font-display text-2xl leading-tight hover:text-clay">{t.name}</Link>
          <p className="shrink-0 text-right font-display text-xl">{money(t.price)}</p>
        </div>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{t.short}</p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-mist pt-4 text-sm">
          <span className="flex items-center gap-1.5 text-muted"><Clock size={14} /> {fmtDuration(t.duration)}{t.sessions > 1 && ` · ${t.sessions}+ sessions`}</span>
          {!t.disabled && <Link to={`/book?t=${t.id}`} className="flex items-center gap-1 font-semibold text-clay hover:gap-2">Book <ArrowRight size={14} /></Link>}
        </div>
      </div>
    </article>
  );
}

export function ProductCard({ p }) {
  const { dispatch } = useStore();
  const toast = useToast();
  return (
    <article className="group">
      <Link to={`/shop/${p.id}`} className="relative block overflow-hidden rounded-[1.5rem] bg-sand">
        <img src={p.image} alt={p.name} loading="lazy" className={`aspect-square w-full object-cover transition duration-700 group-hover:scale-105 ${p.outOfStock ? "opacity-60 grayscale" : ""}`} />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.bestseller && <span className="rounded-full bg-ink px-3 py-1 text-xs text-cream">Bestseller</span>}
          {p.isNew && <span className="rounded-full bg-peach px-3 py-1 text-xs text-ink">New</span>}
        </div>
        {p.outOfStock && <span className="absolute inset-x-3 bottom-3 rounded-full bg-ink/85 py-2 text-center text-sm text-cream">Out of stock</span>}
      </Link>
      <div className="mt-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">{p.type} · {p.size}</p>
        <Link to={`/shop/${p.id}`} className="mt-1 block font-display text-xl leading-tight hover:text-clay">{p.name}</Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Stars value={p.rating} /> {p.reviews}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-display text-xl">{money(p.price)}</span>
          <button type="button" disabled={p.outOfStock} onClick={() => { dispatch({ type: "cart/add", id: p.id }); toast(`${p.name} added to your bag`); }} className="flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm text-cream transition hover:bg-clay disabled:opacity-40" aria-label={`Add ${p.name} to bag`}>
            <ShoppingBag size={15} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}

/* ---------- bag ---------- */

export function CartDrawer({ open, onClose }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const lines = cartLines(state.cart);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const go = (to) => {
    onClose();
    navigate(to);
  };
  return (
    <Drawer open={open} onClose={onClose} label="Your bag">
      <div className="flex items-center justify-between border-b border-mist px-6 py-5">
        <h2 className="font-display text-3xl">Your bag</h2>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close"><X /></button>
      </div>
      {lines.length === 0 ? (
        <div className="flex flex-1 items-center p-6"><Empty icon={ShoppingBag} title="Your bag is empty" text="Clinic-grade skincare, picked by our therapists." action={<Button onClick={() => go("/shop")}>Shop skincare</Button>} /></div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-mist overflow-y-auto px-6">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-4 py-5">
                <img src={l.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2"><p className="font-display text-lg leading-tight">{l.name}</p><p className="tabular-nums">{money(l.price * l.qty)}</p></div>
                  <p className="text-sm text-muted">{l.size}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <QtyStepper size="sm" min={0} max={10} value={l.qty} onChange={(qty) => dispatch({ type: "cart/qty", id: l.id, qty })} />
                    <button type="button" onClick={() => dispatch({ type: "cart/remove", id: l.id })} className="flex items-center gap-1 text-sm text-muted hover:text-clay"><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-mist bg-white px-6 py-5">
            <p className="flex items-center gap-2 text-sm text-muted"><Truck size={15} /> {subtotal >= FREE_SHIPPING_OVER ? "Free delivery across Kosovo" : `Add ${money(FREE_SHIPPING_OVER - subtotal)} for free delivery`}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist"><div className="h-full rounded-full bg-sage transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100)}%` }} /></div>
            <div className="mt-4 flex items-baseline justify-between"><span className="text-muted">Subtotal</span><span className="font-display text-3xl">{money(subtotal)}</span></div>
            <Button className="mt-4 w-full" size="lg" onClick={() => go("/checkout")}>Checkout <ArrowRight size={18} /></Button>
          </div>
        </>
      )}
    </Drawer>
  );
}

/* ---------- chrome ---------- */

const links = [
  { to: "/treatments", label: "Treatments" },
  { to: "/skin-quiz", label: "Skin quiz" },
  { to: "/shop", label: "Shop" },
  { to: "/results", label: "Results" },
  { to: "/about", label: "Clinic" },
  { to: "/contact", label: "Contact" },
];

function OpenBanner() {
  const today = isoDate(new Date());
  const hrs = hoursOn(today);
  const h = new Date().getHours();
  const open = hrs && h >= hrs[0] && h < hrs[1];
  return (
    <div className="bg-ink py-2 text-center text-xs tracking-wide text-cream/85">
      <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${open ? "bg-[#8FD3A6]" : "bg-clay"}`} />
      {open ? `Open now until ${hrs[1]}:00` : "Closed now · book online any time"}
      <span className="hidden sm:inline"> · {clinic.address} · <a href={clinic.phoneHref} className="hover:text-peach">{clinic.phone}</a></span>
    </div>
  );
}

export function Navbar({ onCart }) {
  const { state } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const count = state.cart.reduce((s, l) => s + l.qty, 0);
  const upcoming = state.appointments.filter((a) => isUpcoming(a)).length;
  useEffect(() => setOpen(false), [pathname]);
  return (
    <>
      <OpenBanner />
      <header className="sticky top-0 z-50 border-b border-mist/70 bg-cream/90 backdrop-blur-xl">
        <div className="container-x flex h-[76px] items-center gap-4">
          <Logo />
          <nav className="ml-auto hidden items-center gap-0.5 xl:flex">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-full px-3.5 py-2 text-[15px] transition ${isActive ? "bg-ink/[.07] font-semibold" : "hover:bg-ink/5"}`}>{l.label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center gap-1 xl:ml-2">
            <Link to="/account" className="relative flex h-11 items-center gap-2 rounded-full px-3 text-sm hover:bg-ink/5" aria-label={`My visits${upcoming ? `, ${upcoming} upcoming` : ""}`}>
              <CalendarHeart size={19} /> <span className="hidden md:inline">My visits</span>
              {upcoming > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sage px-1 text-[11px] font-semibold text-white">{upcoming}</span>}
            </Link>
            <button type="button" onClick={onCart} className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5" aria-label={`Bag, ${count} items`}>
              <ShoppingBag size={19} />
              {count > 0 && <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-white">{count}</span>}
            </button>
            <Button to="/book" size="sm" className="ml-1 hidden sm:inline-flex">Book now</Button>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full xl:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <MenuIcon />}</button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-mist xl:hidden">
              <div className="container-x flex flex-col py-3">
                {[{ to: "/book", label: "Book an appointment" }, ...links, { to: "/gift-cards", label: "Gift cards" }, { to: "/account", label: "My visits" }].map((l) => <Link key={l.to} to={l.to} className="border-b border-mist/60 py-4 font-display text-2xl">{l.label}</Link>)}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

export function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  return (
    <footer className="mt-20 bg-ink text-cream">
      <div className="container-x grid gap-10 border-b border-cream/10 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="font-display text-4xl leading-tight sm:text-5xl">Healthy skin is a plan, <em className="text-peach">not a product.</em></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/book" variant="accent">Book an appointment <ArrowUpRight size={16} /></Button>
            <Button to="/skin-quiz" variant="ghostLight"><Sparkles size={16} /> Take the skin quiz</Button>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (validators.email(email)) return toast("Enter a valid email", "error");
            dispatch({ type: "subscribe", email: email.trim().toLowerCase() });
            setEmail("");
            toast("Subscribed! Use GLOW10 for 10% off skincare.");
          }}
          className="self-end"
          noValidate
        >
          <p className="text-sm text-cream/70">Skin tips once a month, and 10% off your first skincare order.</p>
          <div className="mt-3 flex rounded-full border border-cream/20 p-1 focus-within:border-peach">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-cream/40" />
            <button type="submit" className="rounded-full bg-peach px-5 py-2.5 text-sm font-semibold text-ink">Subscribe</button>
          </div>
        </form>
      </div>
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-cream/65">Advanced treatments and personalised plans to help your skin look and feel its healthiest.</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-peach">Visit</h3>
          <p className="mt-4 flex gap-2 text-sm text-cream/75"><MapPin size={16} className="shrink-0" /> {clinic.address}</p>
          <p className="mt-2 flex gap-2 text-sm text-cream/75"><Phone size={16} className="shrink-0" /> <a href={clinic.phoneHref} className="hover:text-peach">{clinic.phone}</a></p>
          <ul className="mt-3 space-y-1 text-sm text-cream/75">{clinic.hoursLabel.map(([d, h]) => <li key={d} className="flex justify-between gap-4"><span>{d}</span><span>{h}</span></li>)}</ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-peach">Treatments</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/75">
            {[["/treatments?c=facial", "Facials"], ["/treatments?c=laser", "Laser & light"], ["/treatments?c=advanced", "Microneedling & peels"], ["/treatments/skin-consultation", "Skin consultations"], ["/results", "Case studies"]].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-cream">{l}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-peach">Help</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/75">
            {[["/account", "My visits & orders"], ["/gift-cards", "Gift cards"], ["/shop", "Skincare shop"], ["/contact", "FAQ & contact"], ["/admin", "Clinic login"]].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-cream">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-cream/10 py-6 text-xs text-cream/45 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Dermacare. A portfolio project by Albina Demaj.</p>
        <p>Demo clinic: bookings and payments are simulated · Stock photography</p>
      </div>
    </footer>
  );
}
