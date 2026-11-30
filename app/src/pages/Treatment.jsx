import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Euro, Repeat, Sun, Check, AlertTriangle, ArrowRight, ChevronDown } from "lucide-react";
import { Badge, Button } from "../components/ui";
import { Avatar, ProductCard } from "../components/Common";
import { useStore } from "../store/store";
import { addons, categories, concerns, faqs } from "../data/clinic";
import { coursePrice, fmtDuration, money, qualified } from "../lib/utils";
import NotFound from "./NotFound";

export default function Treatment() {
  const { id } = useParams();
  const { catalog } = useStore();
  const [care, setCare] = useState("before");
  const [open, setOpen] = useState(-1);
  const t = catalog.treatments.find((x) => x.id === id);
  if (!t) return <NotFound />;
  const products = catalog.products.filter((p) => p.concerns.some((c) => t.concerns.includes(c))).slice(0, 4);
  const extras = addons.filter((a) => a.for.includes(t.category));
  const courseSizes = [1, ...Object.keys(t.course || {}).map(Number)];

  return (
    <div>
      <section className="container-x grid gap-10 pb-16 pt-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <Link to="/treatments" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft size={15} /> All treatments</Link>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone="peach">{categories.find((c) => c.id === t.category)?.label}</Badge>
            {t.popular && <Badge tone="dark">Most booked</Badge>}
          </div>
          <h1 className="mt-4 font-display text-5xl font-light leading-[1] sm:text-6xl">{t.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{t.about}</p>
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[Clock, "Duration", fmtDuration(t.duration)], [Euro, "From", money(t.price)], [Repeat, "Ideal course", t.sessions > 1 ? `${t.sessions} sessions` : "Single visit"], [Sun, "Downtime", t.downtime]].map(([Icon, l, v]) => (
              <div key={l} className="rounded-2xl bg-white p-4 shadow-card"><Icon size={18} className="text-clay" /><dt className="mt-2 text-xs uppercase tracking-widest text-muted">{l}</dt><dd className="mt-0.5 font-semibold leading-tight">{v}</dd></div>
            ))}
          </dl>
          {t.consultFirst && (
            <p className="mt-6 flex gap-3 rounded-2xl bg-peach/30 p-4 text-sm"><AlertTriangle size={18} className="shrink-0 text-clay" /><span>First time? Laser and IPL need a consultation and patch test first. <Link to="/book?t=skin-consultation" className="font-semibold underline">Book one for €25</Link></span></p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {t.disabled ? <p className="rounded-full bg-sand px-5 py-3 text-sm">Not bookable online right now. Call us to book.</p> : <Button to={`/book?t=${t.id}`} size="lg">Book {t.name} <ArrowRight size={18} /></Button>}
            <Button to="/skin-quiz" size="lg" variant="outline">Is it right for me?</Button>
          </div>
        </div>
        <div className="relative">
          <img src={t.image} alt="" className="aspect-[4/5] w-full rounded-[2.5rem] object-cover lg:sticky lg:top-28" />
        </div>
      </section>

      <section className="bg-sand py-16">
        <div className="container-x grid gap-10 lg:grid-cols-3">
          <div>
            <h2 className="font-display text-3xl">What to expect</h2>
            <ol className="mt-6 space-y-4">
              {t.expect.map((s, i) => <li key={s} className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm text-cream">{i + 1}</span><span className="pt-1">{s}</span></li>)}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-3xl">Care instructions</h2>
            <div className="mt-6 inline-flex rounded-full bg-white p-1 shadow-card" role="tablist">
              {[["before", "Before"], ["after", "After"]].map(([k, l]) => <button key={k} role="tab" aria-selected={care === k} type="button" onClick={() => setCare(k)} className={`rounded-full px-5 py-2 text-sm font-semibold ${care === k ? "bg-ink text-cream" : ""}`}>{l}</button>)}
            </div>
            <ul className="mt-5 space-y-3">{t[care].map((s) => <li key={s} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-sage" /> {s}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-3xl">Good for</h2>
            <div className="mt-6 flex flex-wrap gap-2">{t.concerns.map((c) => <Link key={c} to={`/treatments?concern=${c}`} className="rounded-full bg-white px-4 py-2 text-sm shadow-card hover:bg-ink hover:text-cream">{concerns.find((x) => x.id === c)?.label}</Link>)}</div>
            {extras.length > 0 && (
              <>
                <h3 className="mt-8 font-semibold">Popular add-ons</h3>
                <ul className="mt-3 divide-y divide-ink/10">{extras.map((a) => <li key={a.id} className="flex justify-between py-2 text-sm"><span>{a.label} <span className="text-muted">+{a.minutes} min</span></span><span>+{money(a.price)}</span></li>)}</ul>
              </>
            )}
          </div>
        </div>
      </section>

      {!t.disabled && (
        <section className="container-x py-16">
          <h2 className="font-display text-4xl">Prices & courses</h2>
          <div className={`mt-8 grid gap-5 ${courseSizes.length === 3 ? "md:grid-cols-3" : courseSizes.length === 2 ? "md:grid-cols-2 lg:max-w-3xl" : "max-w-md"}`}>
            {courseSizes.map((n) => {
              const total = coursePrice(t, n);
              const best = n === Math.max(...courseSizes) && n > 1;
              return (
                <div key={n} className={`rounded-[1.75rem] p-6 ${best ? "bg-ink text-cream" : "bg-white shadow-card"}`}>
                  <div className="flex items-center justify-between"><p className="font-display text-2xl">{n === 1 ? "Single session" : `Course of ${n}`}</p>{n > 1 && <Badge tone={best ? "gold" : "green"}>Save {t.course[n]}%</Badge>}</div>
                  <p className="mt-4 font-display text-5xl">{money(total)}</p>
                  <p className={`text-sm ${best ? "text-cream/60" : "text-muted"}`}>{n > 1 ? `${money(Math.round((total / n) * 100) / 100)} per session · pay at your first visit` : "Pay at the clinic"}</p>
                  <Button to={`/book?t=${t.id}${n > 1 ? `&course=${n}` : ""}`} variant={best ? "accent" : "outline"} className="mt-6 w-full">{n > 1 ? "Book the course" : "Book a session"}</Button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="container-x grid gap-10 pb-6 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 className="font-display text-4xl">Who performs it</h2>
          <div className="mt-6 space-y-3">
            {qualified(t).map((p) => (
              <Link key={p.id} to={`/book?t=${t.id}&p=${p.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card transition hover:shadow-lift">
                <Avatar person={p} /><span className="flex-1"><b className="block">{p.name}</b><span className="text-sm text-muted">{p.role}</span></span><ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-4xl">Questions</h2>
          <div className="mt-4 divide-y divide-mist border-y border-mist">
            {faqs.slice(0, 4).map((q, n) => (
              <div key={q.q}>
                <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-4 text-left font-semibold">{q.q}<ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} size={18} /></button>
                {open === n && <p className="pb-4 text-muted">{q.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="container-x pt-16">
          <h2 className="font-display text-4xl">Support your results at home</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </div>
  );
}
