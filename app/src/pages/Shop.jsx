import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Sparkles, X } from "lucide-react";
import { Button, Empty, PageHeader } from "../components/ui";
import { ProductCard } from "../components/Common";
import { useStore } from "../store/store";
import { concerns, skinTypes } from "../data/clinic";

const sorts = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", rating: "Top rated" };

export default function Shop() {
  const { state, catalog } = useStore();
  const [params, setParams] = useSearchParams();
  const type = params.get("type") || "all";
  const skin = params.get("skin") || "";
  const concern = params.get("concern") || "";
  const sort = params.get("sort") || "featured";
  const q = params.get("q") || "";
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    if (!v || v === "all") p.delete(k);
    else p.set(k, v);
    setParams(p, { replace: true });
  };
  const types = ["all", ...new Set(catalog.products.map((p) => p.type))];
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let l = catalog.products.filter((p) => (type === "all" || p.type === type) && (!skin || p.skin.includes(skin)) && (!concern || p.concerns.includes(concern)) && (!term || `${p.name} ${p.type} ${p.key.join(" ")}`.toLowerCase().includes(term)));
    if (sort === "price-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "featured") l = [...l].sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
    return l;
  }, [catalog.products, type, skin, concern, sort, q]);
  const filtered = skin || concern || q || type !== "all";

  return (
    <>
      <PageHeader eyebrow="Clinic shop" title="Skincare that works with your treatments" intro="Natural, vegan formulas with bioactive ingredients. Free delivery over €40 or collect at the clinic." image="./images/clinic-shop.webp" />
      <div className="container-x py-10">
        {state.quiz ? (
          <Link to="/skin-quiz" className="mb-8 flex items-center gap-3 rounded-2xl bg-peach/40 p-4 text-sm hover:bg-peach/60"><Sparkles size={18} className="text-clay" /> Your quiz says <b>{skinTypes[state.quiz.skin].label.toLowerCase()} skin</b>. See your personal routine →</Link>
        ) : (
          <Link to="/skin-quiz" className="mb-8 flex items-center gap-3 rounded-2xl bg-sand p-4 text-sm hover:bg-mist"><Sparkles size={18} className="text-clay" /> Not sure what to buy? Take the 2-minute skin quiz for a routine →</Link>
        )}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product type">
          {types.map((t) => <button key={t} type="button" role="tab" aria-selected={type === t} onClick={() => set("type", t)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${type === t ? "bg-ink text-cream" : "bg-white shadow-card hover:bg-sand"}`}>{t === "all" ? "All" : t}</button>)}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 sm:max-w-xs">
            <Search size={16} className="text-muted" />
            <input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search products or ingredients" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <select aria-label="Skin type" value={skin} onChange={(e) => set("skin", e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm">
            <option value="">Any skin type</option>
            {[...Object.entries(skinTypes).map(([k, v]) => [k, v.label]), ["sensitive", "Sensitive"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select aria-label="Concern" value={concern} onChange={(e) => set("concern", e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm">
            <option value="">Any concern</option>
            {concerns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <select aria-label="Sort" value={sort} onChange={(e) => set("sort", e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm">
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {filtered && <button type="button" onClick={() => setParams({}, { replace: true })} className="flex items-center gap-1 rounded-full px-3 py-2 text-sm text-muted hover:text-ink"><X size={14} /> Clear</button>}
        </div>
        <p className="mt-6 text-sm text-muted">{list.length} product{list.length === 1 ? "" : "s"}</p>
        {list.length ? (
          <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="mt-6"><Empty icon={Search} title="Nothing matches" text="Try fewer filters." action={<Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} /></div>
        )}
        <Link to="/gift-cards" className="mt-16 grid items-center overflow-hidden rounded-[2rem] bg-ink text-cream sm:grid-cols-2">
          <div className="p-8 sm:p-10"><p className="text-xs font-bold uppercase tracking-[0.25em] text-peach">Gift cards</p><p className="mt-3 font-display text-4xl">Give someone a glow.</p><p className="mt-2 text-cream/70">For any treatment or product. Delivered by email instantly.</p></div>
          <img src="./images/ritual.webp" alt="" className="h-56 w-full object-cover sm:h-full" loading="lazy" />
        </Link>
      </div>
    </>
  );
}
