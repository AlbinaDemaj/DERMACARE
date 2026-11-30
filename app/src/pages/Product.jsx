import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Truck, Leaf, Rabbit, Recycle, Check } from "lucide-react";
import { Badge, Button, QtyStepper } from "../components/ui";
import { ProductCard, Stars, TreatmentCard } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { FREE_SHIPPING_OVER, concerns, skinTypes } from "../data/clinic";
import { openBag } from "../lib/bag";
import { money } from "../lib/utils";
import NotFound from "./NotFound";

const reviews = [
  { name: "Arta", stars: 5, text: "My skin drinks it up. I noticed a difference after a week." },
  { name: "Leonora", stars: 5, text: "Recommended by my therapist after a peel and it calmed everything down." },
  { name: "Mimoza", stars: 4, text: "Lovely texture and no strong smell. A little goes a long way." },
];

export default function Product() {
  const { id } = useParams();
  const { dispatch, catalog } = useStore();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const p = catalog.products.find((x) => x.id === id);
  if (!p) return <NotFound />;
  const related = catalog.products.filter((x) => x.id !== p.id && x.concerns.some((c) => p.concerns.includes(c))).slice(0, 4);
  const pairs = catalog.treatments.filter((t) => t.category !== "consultation" && t.concerns.some((c) => p.concerns.includes(c))).slice(0, 2);
  const add = () => {
    dispatch({ type: "cart/add", id: p.id, qty });
    toast(`${qty} × ${p.name} added`);
    openBag();
  };

  return (
    <div className="container-x py-8">
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft size={15} /> Shop</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded-[2.5rem] bg-sand"><img src={p.image} alt={p.name} className={`aspect-square w-full object-cover ${p.outOfStock ? "grayscale" : ""}`} /></div>
        <div>
          <div className="flex flex-wrap gap-2">{p.bestseller && <Badge tone="dark">Bestseller</Badge>}{p.isNew && <Badge tone="peach">New</Badge>}<Badge>{p.type} · {p.size}</Badge></div>
          <h1 className="mt-4 font-display text-5xl font-light leading-[1.02]">{p.name}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Stars value={p.rating} /> {p.rating} · {p.reviews} reviews</p>
          <p className="mt-5 text-lg leading-relaxed text-muted">{p.about}</p>
          <p className="mt-6 font-display text-4xl">{money(p.price)}</p>
          {p.outOfStock ? (
            <p className="mt-6 rounded-2xl bg-sand p-4">Out of stock right now. Ask at the clinic, we restock weekly.</p>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <QtyStepper value={qty} onChange={setQty} max={10} />
              <Button size="lg" onClick={add} className="flex-1 sm:flex-none"><ShoppingBag size={18} /> Add to bag · {money(p.price * qty)}</Button>
            </div>
          )}
          <p className="mt-4 flex items-center gap-2 text-sm text-muted"><Truck size={15} /> Free delivery over {money(FREE_SHIPPING_OVER)} · collect at the clinic for free</p>
          <div className="mt-8 grid gap-6 border-t border-mist pt-8 sm:grid-cols-2">
            <div><h2 className="text-xs font-bold uppercase tracking-widest text-muted">Key ingredients</h2><ul className="mt-3 space-y-1.5">{p.key.map((k) => <li key={k} className="flex gap-2"><Check size={16} className="mt-1 text-sage" /> {k}</li>)}</ul></div>
            <div><h2 className="text-xs font-bold uppercase tracking-widest text-muted">How to use</h2><p className="mt-3">{p.how}</p></div>
            <div><h2 className="text-xs font-bold uppercase tracking-widest text-muted">Skin types</h2><p className="mt-3">{p.skin.map((s) => skinTypes[s]?.label || "Sensitive").join(", ")}</p></div>
            <div><h2 className="text-xs font-bold uppercase tracking-widest text-muted">Helps with</h2><p className="mt-3">{p.concerns.map((c) => concerns.find((x) => x.id === c)?.label).join(", ")}</p></div>
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">{[[Leaf, "Natural ingredients"], [Rabbit, "Vegan"], [Recycle, "Recyclable"]].map(([I, l]) => <span key={l} className="flex items-center gap-1.5"><I size={16} className="text-sage" /> {l}</span>)}</div>
        </div>
      </div>

      <section className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-4xl">Reviews</h2>
          <p className="mt-2 flex items-center gap-2"><span className="font-display text-5xl">{p.rating}</span><span><Stars value={p.rating} /><span className="block text-sm text-muted">{p.reviews} reviews</span></span></p>
        </div>
        <ul className="space-y-4">{reviews.map((r) => <li key={r.name} className="rounded-2xl bg-white p-5 shadow-card"><div className="flex items-center justify-between"><b>{r.name}</b><Stars value={r.stars} /></div><p className="mt-2 text-muted">{r.text}</p><p className="mt-2 text-xs text-sage">Verified buyer</p></li>)}</ul>
      </section>

      {pairs.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-4xl">Pairs well with</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">{pairs.map((t) => <TreatmentCard key={t.id} t={t} compact />)}</div>
        </section>
      )}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-4xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </div>
  );
}
