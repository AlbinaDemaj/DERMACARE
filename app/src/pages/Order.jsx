import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Package, Printer, Truck, Store, ShoppingBag } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { useStore } from "../store/store";
import { clinic } from "../data/clinic";
import { ORDER_FLOW, ORDER_LABEL, fmtDateTime, money } from "../lib/utils";

export default function Order() {
  const { id } = useParams();
  const { state } = useStore();
  const o = state.orders.find((x) => x.id === id);
  if (!o) return <div className="container-x py-20"><Empty icon={Package} title="Order not found" text="It may have been placed on another device." action={<Button to="/shop">Back to the shop</Button>} /></div>;
  const flow = ORDER_FLOW[o.delivery.method];
  const idx = flow.indexOf(o.status);
  const when = (s) => o.history.find((h) => h.status === s)?.at;
  return (
    <div className="container-x max-w-4xl py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white"><Check size={30} /></span>
        <h1 className="mt-5 font-display text-5xl font-light">Thank you, {o.customer.name.split(" ")[0]}!</h1>
        <p className="mt-2 text-muted">Order <b className="text-ink">{o.id}</b> · receipt sent to {o.customer.email}</p>
      </motion.div>

      {o.status === "cancelled" ? (
        <p className="mt-10 rounded-2xl bg-clay/10 p-5 text-center text-clay">This order was cancelled and refunded.</p>
      ) : (
        <ol className="mt-12 grid grid-cols-4 gap-2" aria-label="Order progress">
          {flow.map((s, i) => (
            <li key={s} className="text-center">
              <div className={`h-1.5 rounded-full ${i <= idx ? "bg-sage" : "bg-mist"}`} />
              <p className={`mt-3 text-sm font-semibold ${i <= idx ? "" : "text-muted"}`}>{ORDER_LABEL[s]}</p>
              {when(s) && <p className="text-xs text-muted">{fmtDateTime(when(s))}</p>}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-12 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[1.75rem] bg-white p-6 shadow-card">
          <div className="flex items-center justify-between"><h2 className="font-display text-2xl">Items</h2><Badge tone={o.status === "cancelled" ? "red" : "green"}>{ORDER_LABEL[o.status]}</Badge></div>
          <ul className="mt-4 divide-y divide-mist">
            {o.lines.map((l) => <li key={l.id} className="flex items-center gap-4 py-3"><img src={l.image} alt="" className="h-14 w-14 rounded-xl object-cover" /><span className="flex-1">{l.name}<span className="block text-sm text-muted">{l.size} × {l.qty}</span></span><span>{money(l.price * l.qty)}</span></li>)}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-mist pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.totals.subtotal)}</dd></div>
            {o.totals.discount > 0 && <div className="flex justify-between text-sage"><dt>Discount {o.promo && `(${o.promo})`}</dt><dd>−{money(o.totals.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{o.totals.shipping ? money(o.totals.shipping) : "Free"}</dd></div>
            {o.totals.giftCard > 0 && <div className="flex justify-between text-clay"><dt>Gift card {o.voucher?.code}</dt><dd>−{money(o.totals.giftCard)}</dd></div>}
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>Paid</dt><dd>{money(o.totals.total)} <span className="font-normal text-muted">· {o.payment}</span></dd></div>
          </dl>
        </section>
        <aside className="space-y-4">
          <div className="rounded-[1.75rem] bg-sand p-6">
            {o.delivery.method === "ship" ? (
              <><h3 className="flex items-center gap-2 font-semibold"><Truck size={18} className="text-clay" /> Delivering to</h3><p className="mt-2">{o.customer.name}<br />{o.delivery.address}, {o.delivery.city}<br />{o.customer.phone}</p><p className="mt-3 text-sm text-muted">Usually 1–2 working days.</p></>
            ) : (
              <><h3 className="flex items-center gap-2 font-semibold"><Store size={18} className="text-clay" /> Collect from</h3><p className="mt-2">{clinic.address}</p><p className="mt-3 text-sm text-muted">We'll text {o.customer.phone} when it's ready.</p></>
            )}
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer size={15} /> Print receipt</Button>
            <Button size="sm" to="/shop"><ShoppingBag size={15} /> Keep shopping</Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
