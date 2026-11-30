import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, Empty, PageHeader } from "../components/ui";
import { TreatmentCard } from "../components/Common";
import { useStore } from "../store/store";
import { categories, concerns } from "../data/clinic";

const sorts = { popular: "Most popular", price: "Price: low to high", duration: "Shortest first" };

export default function Treatments() {
  const { catalog } = useStore();
  const [params, setParams] = useSearchParams();
  const cat = params.get("c") || "all";
  const concern = params.get("concern") || "";
  const sort = params.get("sort") || "popular";
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    if (!v || v === "all") p.delete(k);
    else p.set(k, v);
    setParams(p, { replace: true });
  };
  const list = useMemo(() => {
    let l = catalog.treatments.filter((t) => (cat === "all" || t.category === cat) && (!concern || t.concerns.includes(concern)));
    if (sort === "price") l = [...l].sort((a, b) => a.price - b.price);
    else if (sort === "duration") l = [...l].sort((a, b) => a.duration - b.duration);
    else l = [...l].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
    return l;
  }, [catalog.treatments, cat, concern, sort]);

  return (
    <>
      <PageHeader eyebrow="Treatments" title="Treatments & prices" intro="Clear prices, honest downtime, and courses that save up to 15%. Not sure? Start with a consultation; the fee comes off your first treatment." image="./images/facial.webp" />
      <div className="container-x py-10">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Category">
          {[{ id: "all", label: "All" }, ...categories].map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} type="button" onClick={() => set("c", c.id)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${cat === c.id ? "bg-ink text-cream" : "bg-white shadow-card hover:bg-sand"}`}>{c.label}</button>
          ))}
          <div className="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto">
            <SlidersHorizontal size={16} className="text-muted" />
            <select aria-label="Skin concern" value={concern} onChange={(e) => set("concern", e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm">
              <option value="">Any concern</option>
              {concerns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => set("sort", e.target.value)} className="h-11 rounded-full border border-ink/15 bg-white px-4 text-sm">
              {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
        {concern && (
          <p className="mt-5 flex items-center gap-2 text-sm text-muted">
            Showing treatments for <b className="text-ink">{concerns.find((c) => c.id === concern)?.label}</b>
            <button type="button" onClick={() => set("concern", "")} className="flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-ink"><X size={13} /> Clear</button>
          </p>
        )}
        {list.length === 0 ? (
          <div className="mt-10"><Empty title="No treatments match" text="Try another concern or category, or let a consultation decide." action={<Button to="/book?t=skin-consultation">Book a consultation</Button>} /></div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TreatmentCard key={t.id} t={t} />)}</div>
        )}
      </div>
    </>
  );
}
