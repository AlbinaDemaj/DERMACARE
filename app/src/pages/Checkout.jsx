import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ShoppingBag, Truck, Store, Gift, Tag, X } from "lucide-react";
import { Button, Empty, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { FREE_SHIPPING_OVER, SHIPPING_FEE, clinic } from "../data/clinic";
import { applyPromo, cardMask, cartLines, money, totals, validate, validators } from "../lib/utils";

const cities = ["Prizren", "Prishtinë", "Pejë", "Gjakovë", "Ferizaj", "Gjilan", "Mitrovicë", "Other"];

export default function Checkout() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const lines = cartLines(state.cart);
  const [method, setMethod] = useState("ship");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [giftInput, setGiftInput] = useState("");
  const [gift, setGift] = useState(null);
  const [giftError, setGiftError] = useState("");
  const pr = state.profile;
  const [f, setF] = useState({ name: pr.name || "", email: pr.email || "", phone: pr.phone || "", address: pr.address || "", city: pr.city || "Prizren", card: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (!lines.length) return <div className="container-x py-20"><Empty icon={ShoppingBag} title="Your bag is empty" action={<Button to="/shop">Shop skincare</Button>} /></div>;

  const live = gift ? state.vouchers.find((v) => v.code === gift.code) : null;
  const tot = totals(lines, { method, promo, voucher: live });
  const needsCard = tot.total > 0;
  const up = (k) => (e) => setF({ ...f, [k]: cardMask(k, e.target.value) });

  const applyGift = () => {
    const c = giftInput.trim().toUpperCase();
    const v = state.vouchers.find((x) => x.code === c);
    if (!v) return setGiftError("We can't find that gift card.");
    if (v.balance <= 0) return setGiftError("This gift card has no balance left.");
    setGift({ code: v.code });
    setGiftError("");
    setGiftInput("");
  };

  const submit = (e) => {
    e.preventDefault();
    const rules = { name: validators.name, email: validators.email, phone: validators.phone };
    if (method === "ship") Object.assign(rules, { address: (v) => (String(v).trim().length >= 5 ? "" : "Enter a street address.") });
    if (needsCard) Object.assign(rules, { card: validators.card, expiry: validators.expiry, cvc: validators.cvc });
    const errs = validate(f, rules);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please check the highlighted fields", "error");
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const id = newRef("SH-");
      const order = {
        id,
        lines: lines.map((l) => ({ id: l.id, name: l.name, price: l.price, qty: l.qty, image: l.image, size: l.size })),
        totals: tot,
        promo: promo?.code || null,
        voucher: live ? { code: live.code } : null,
        delivery: { method, address: f.address.trim(), city: f.city },
        customer: { name: f.name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone.trim() },
        payment: needsCard ? `Card •••• ${f.card.replace(/\s/g, "").slice(-4)}` : "Gift card",
        status: "received",
        placedAt: Date.now(),
        history: [{ status: "received", at: Date.now() }],
      };
      dispatch({ type: "order/place", order, profile: { name: order.customer.name, email: order.customer.email, phone: order.customer.phone, address: f.address.trim(), city: f.city } });
      navigate(`/order/${id}`);
    }, 700);
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-light">Checkout</h1>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl">Delivery</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[["ship", Truck, "Deliver to me", `1–2 days · ${tot.subtotal - tot.discount >= FREE_SHIPPING_OVER ? "free" : money(SHIPPING_FEE)}`], ["pickup", Store, "Collect at the clinic", `Ready in 2 hours · free`]].map(([k, Icon, l, s]) => (
                <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 ${method === k ? "border-ink bg-ink/[.03]" : "border-ink/10"}`}>
                  <input type="radio" name="method" checked={method === k} onChange={() => setMethod(k)} className="accent-[#B8613D]" />
                  <Icon size={20} className="text-clay" /><span><b className="block">{l}</b><span className="text-sm text-muted">{s}</span></span>
                </label>
              ))}
            </div>
            {method === "ship" ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
                <Field label="Street address" autoComplete="street-address" value={f.address} onChange={up("address")} error={errors.address} />
                <Field as="select" label="City" value={f.city} onChange={up("city")}>{cities.map((c) => <option key={c}>{c}</option>)}</Field>
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-sand p-4 text-sm">Collect from {clinic.address}. Bring your order number. Open Mon–Fri 9–19, Sat 9–15.</p>
            )}
          </section>

          <section className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl">Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" autoComplete="name" value={f.name} onChange={up("name")} error={errors.name} />
              <Field label="Phone" type="tel" autoComplete="tel" value={f.phone} onChange={up("phone")} error={errors.phone} />
              <Field className="sm:col-span-2" label="Email" type="email" autoComplete="email" value={f.email} onChange={up("email")} error={errors.email} hint="For your receipt and tracking" />
            </div>
          </section>

          <section className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl"><Lock size={18} /> Payment</h2>
            {needsCard ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
                <Field label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={f.card} onChange={up("card")} error={errors.card} />
                <Field label="Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={f.expiry} onChange={up("expiry")} error={errors.expiry} />
                <Field label="CVC" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={f.cvc} onChange={up("cvc")} error={errors.cvc} />
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-sage/15 p-4 text-sm">Your gift card covers the whole order. No card needed.</p>
            )}
            <p className="mt-3 text-xs text-muted">Demo checkout: no real payment is taken. Try 4242 4242 4242 4242.</p>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-28">
          <div className="rounded-[1.75rem] bg-sand p-6">
            <h2 className="font-display text-2xl">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {lines.map((l) => <li key={l.id} className="flex items-center gap-3"><img src={l.image} alt="" className="h-12 w-12 rounded-lg object-cover" /><span className="min-w-0 flex-1 text-sm leading-tight">{l.name}<span className="block text-muted">× {l.qty}</span></span><span className="text-sm tabular-nums">{money(l.price * l.qty)}</span></li>)}
            </ul>
            <div className="mt-5 space-y-3 border-t border-ink/10 pt-5">
              {promo ? (
                <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm"><span className="flex items-center gap-2"><Tag size={14} className="text-sage" /> {promo.code} · {promo.label}</span><button type="button" onClick={() => setPromo(null)} aria-label="Remove promo code"><X size={15} /></button></p>
              ) : (
                <div>
                  <div className="flex gap-2"><input value={promoInput} onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }} placeholder="Promo code" aria-label="Promo code" className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 text-sm uppercase outline-none focus:border-ink" />
                    <Button type="button" size="sm" variant="outline" className="h-11" onClick={() => { const r = applyPromo(promoInput); if (r.ok) { setPromo(r); setPromoInput(""); toast(`${r.code} applied`); } else setPromoError(r.error); }}>Apply</Button></div>
                  {promoError && <p className="mt-1 text-sm text-clay">{promoError}</p>}
                </div>
              )}
              {live ? (
                <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm"><span className="flex items-center gap-2"><Gift size={14} className="text-clay" /> {live.code} · {money(live.balance)} balance</span><button type="button" onClick={() => setGift(null)} aria-label="Remove gift card"><X size={15} /></button></p>
              ) : (
                <div>
                  <div className="flex gap-2"><input value={giftInput} onChange={(e) => { setGiftInput(e.target.value); setGiftError(""); }} placeholder="Gift card code" aria-label="Gift card code" className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 text-sm uppercase outline-none focus:border-ink" />
                    <Button type="button" size="sm" variant="outline" className="h-11" onClick={applyGift}>Use</Button></div>
                  {giftError && <p className="mt-1 text-sm text-clay">{giftError}</p>}
                </div>
              )}
            </div>
            <dl className="mt-5 space-y-2 border-t border-ink/10 pt-5 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(tot.subtotal)}</dd></div>
              {tot.discount > 0 && <div className="flex justify-between text-sage"><dt>Discount</dt><dd>−{money(tot.discount)}</dd></div>}
              <div className="flex justify-between"><dt>{method === "pickup" ? "Collection" : "Delivery"}</dt><dd>{tot.shipping ? money(tot.shipping) : "Free"}</dd></div>
              {tot.giftCard > 0 && <div className="flex justify-between text-clay"><dt>Gift card</dt><dd>−{money(tot.giftCard)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-3"><dt className="font-semibold">Total</dt><dd className="font-display text-3xl">{money(tot.total)}</dd></div>
            </dl>
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>{busy ? "Processing…" : needsCard ? `Pay ${money(tot.total)}` : "Place order"}</Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
