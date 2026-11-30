import { useState } from "react";
import { Gift, Lock, Search, Copy, Check, Mail } from "lucide-react";
import { Button, Field, Modal } from "../components/ui";
import { Logo } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { voucherAmounts, voucherDesigns } from "../data/clinic";
import { cardMask, fmtDate, money, validate, validators, voucherCode } from "../lib/utils";

export function VoucherArt({ design, amount, to, from, message, code, small }) {
  const d = voucherDesigns.find((x) => x.id === design) || voucherDesigns[0];
  return (
    <div className={`relative flex aspect-[1.6] w-full flex-col justify-between overflow-hidden rounded-[1.75rem] shadow-lift ${small ? "p-4" : "p-6 sm:p-8"}`} style={{ background: d.bg, color: d.ink }}>
      <svg viewBox="0 0 200 200" className="absolute -right-10 -top-10 h-56 w-56 opacity-15" aria-hidden="true"><path d="M100 20c22 28 40 46 40 70a40 40 0 0 1-80 0c0-24 18-42 40-70z" fill="currentColor" /></svg>
      <div className="flex items-start justify-between">
        <div><p className={`font-display ${small ? "text-xl" : "text-3xl"}`}>Dermacare</p><p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Gift card</p></div>
        <p className={`font-display ${small ? "text-3xl" : "text-5xl"}`}>{money(amount || 0)}</p>
      </div>
      {!small && <p className="line-clamp-2 max-w-[80%] font-display text-lg italic opacity-90">{message || "A little time for your skin."}</p>}
      <div className="flex items-end justify-between gap-3 text-sm">
        <p>{to ? <>For <b>{to}</b></> : "For someone lovely"}{from && <> · from {from}</>}</p>
        {code && <p className="font-mono text-xs tracking-wider opacity-80">{code}</p>}
      </div>
    </div>
  );
}

export default function GiftCards() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ amount: 100, custom: "", design: "peach", to: "", toEmail: "", from: state.profile.name || "", email: state.profile.email || "", message: "", card: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [check, setCheck] = useState("");
  const [found, setFound] = useState(undefined);
  const [copied, setCopied] = useState(false);
  const amount = f.amount === "custom" ? Number(f.custom) || 0 : f.amount;
  const up = (k) => (e) => setF({ ...f, [k]: cardMask(k, e.target.value) });

  const submit = (e) => {
    e.preventDefault();
    const errs = validate({ ...f, amount }, {
      amount: (v) => (v >= 20 && v <= 500 ? "" : "Choose between €20 and €500."),
      to: validators.name, toEmail: validators.email, from: validators.name, email: validators.email,
      card: validators.card, expiry: validators.expiry, cvc: validators.cvc,
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const voucher = { code: voucherCode(), amount, balance: amount, design: f.design, to: f.to.trim(), toEmail: f.toEmail.trim(), from: f.from.trim(), email: f.email.trim().toLowerCase(), message: f.message.trim(), createdAt: Date.now(), uses: [] };
    dispatch({ type: "voucher/buy", voucher });
    dispatch({ type: "profile", profile: { name: f.from.trim(), email: voucher.email } });
    setDone(voucher);
    setF({ ...f, to: "", toEmail: "", message: "", card: "", expiry: "", cvc: "" });
  };

  return (
    <div className="container-x py-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-28 lg:h-fit">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-clay">Gift cards</p>
          <h1 className="mt-3 font-display text-5xl font-light leading-[1] sm:text-6xl">Give someone a glow.</h1>
          <p className="mt-4 text-muted">Valid 12 months for any treatment or product, in the clinic and in the online shop. Sent by email straight away.</p>
          <div className="mt-8"><VoucherArt design={f.design} amount={amount} to={f.to} from={f.from} message={f.message} /></div>
          <form className="mt-10 rounded-[1.75rem] bg-sand p-6" onSubmit={(e) => { e.preventDefault(); setFound(state.vouchers.find((v) => v.code === check.trim().toUpperCase()) || null); }}>
            <h2 className="flex items-center gap-2 font-display text-2xl"><Search size={18} /> Check a balance</h2>
            <div className="mt-3 flex gap-2"><input value={check} onChange={(e) => { setCheck(e.target.value); setFound(undefined); }} placeholder="DC-XXXX-XXXX" aria-label="Gift card code" className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 text-sm uppercase outline-none focus:border-ink" /><Button type="submit" size="sm" className="h-11">Check</Button></div>
            {found === null && <p className="mt-2 text-sm text-clay">No gift card with that code.</p>}
            {found && <p className="mt-2 text-sm">Balance <b>{money(found.balance)}</b> of {money(found.amount)} · valid until {fmtDate(found.createdAt + 365 * 86400000, { day: "numeric", month: "long", year: "numeric" })}</p>}
          </form>
        </div>

        <form noValidate onSubmit={submit} className="space-y-6">
          <section className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl">1. Amount & design</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {voucherAmounts.map((a) => <button key={a} type="button" aria-pressed={f.amount === a} onClick={() => setF({ ...f, amount: a })} className={`h-11 rounded-full px-5 font-semibold ${f.amount === a ? "bg-ink text-cream" : "bg-sand"}`}>{money(a)}</button>)}
              <button type="button" aria-pressed={f.amount === "custom"} onClick={() => setF({ ...f, amount: "custom" })} className={`h-11 rounded-full px-5 font-semibold ${f.amount === "custom" ? "bg-ink text-cream" : "bg-sand"}`}>Other</button>
            </div>
            {f.amount === "custom" && <Field className="mt-4 max-w-[200px]" label="Amount (€)" type="number" min={20} max={500} value={f.custom} onChange={(e) => setF({ ...f, custom: e.target.value })} />}
            {errors.amount && <p className="mt-2 text-sm text-clay">{errors.amount}</p>}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {voucherDesigns.map((d) => <button key={d.id} type="button" aria-pressed={f.design === d.id} onClick={() => setF({ ...f, design: d.id })} className={`h-16 rounded-2xl ring-offset-2 transition ${f.design === d.id ? "ring-2 ring-ink" : ""}`} style={{ background: d.bg }} aria-label={`${d.label} design`} />)}
            </div>
          </section>
          <section className="grid gap-4 rounded-[1.75rem] bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8">
            <h2 className="font-display text-2xl sm:col-span-2">2. Who is it for?</h2>
            <Field label="Recipient's name" value={f.to} onChange={up("to")} error={errors.to} />
            <Field label="Recipient's email" type="email" value={f.toEmail} onChange={up("toEmail")} error={errors.toEmail} />
            <Field className="sm:col-span-2" as="textarea" label="Message (optional)" maxLength={140} value={f.message} onChange={up("message")} hint={`${140 - f.message.length} characters left`} />
            <Field label="Your name" value={f.from} onChange={up("from")} error={errors.from} />
            <Field label="Your email" type="email" value={f.email} onChange={up("email")} error={errors.email} hint="We send you a copy" />
          </section>
          <section className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl"><Lock size={18} /> 3. Payment</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
              <Field label="Card number" inputMode="numeric" placeholder="4242 4242 4242 4242" value={f.card} onChange={up("card")} error={errors.card} />
              <Field label="Expiry" inputMode="numeric" placeholder="MM/YY" value={f.expiry} onChange={up("expiry")} error={errors.expiry} />
              <Field label="CVC" inputMode="numeric" placeholder="123" value={f.cvc} onChange={up("cvc")} error={errors.cvc} />
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full"><Gift size={18} /> Buy gift card · {money(amount)}</Button>
          </section>
        </form>
      </div>

      <Modal open={Boolean(done)} onClose={() => setDone(null)} label="Gift card sent">
        {done && (
          <div className="p-6 sm:p-8">
            <h2 className="font-display text-3xl">Sent to {done.to}!</h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Mail size={15} /> {done.toEmail} · copy to {done.email}</p>
            <div className="mt-6"><VoucherArt {...done} /></div>
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-sand p-3">
              <code className="font-mono text-lg tracking-wider">{done.code}</code>
              <Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(done.code); setCopied(true); toast("Code copied"); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={14} /> : <Copy size={14} />} Copy</Button>
            </div>
            <div className="mt-5 flex justify-between"><Logo /><Button onClick={() => setDone(null)}>Done</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
