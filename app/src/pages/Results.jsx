import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Quote, ArrowRight } from "lucide-react";
import { Button, PageHeader, Reveal } from "../components/ui";
import { Avatar } from "../components/Common";
import { caseStudies, treatments } from "../data/clinic";
import { staff } from "../lib/utils";

export default function Results() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  }, [hash]);
  return (
    <>
      <PageHeader eyebrow="Case studies" title="Results take a plan" intro="Three client journeys, shared with permission: what we did, how long it took and what changed. Individual results vary." image="./images/mirror.webp" />
      <div className="container-x space-y-24 py-16">
        {caseStudies.map((c, i) => {
          const t = treatments.find((x) => x.id === c.treatment);
          const p = staff(c.by);
          return (
            <section key={c.id} id={c.id} className="scroll-mt-28">
              <Reveal className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <img src={c.image} alt="" className="aspect-[4/5] w-full rounded-[2.5rem] object-cover" loading="lazy" />
                <div>
                  <p className="text-sm text-muted">Client, {c.age} · {c.weeks} weeks · {c.sessions} sessions</p>
                  <h2 className="mt-2 font-display text-5xl font-light leading-[1.02]">{c.title}</h2>
                  <div className="mt-6 grid grid-cols-3 gap-3">{c.metrics.map(([l, v]) => <div key={l} className="rounded-2xl bg-white p-4 shadow-card"><p className="font-display text-2xl text-clay">{v}</p><p className="text-xs uppercase tracking-widest text-muted">{l}</p></div>)}</div>
                  <ol className="mt-8 space-y-4 border-l-2 border-mist pl-6">
                    {c.steps.map((s, n) => <li key={s} className="relative"><span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-cream bg-clay" /><p className="text-xs font-bold uppercase tracking-widest text-muted">Step {n + 1}</p><p className="mt-0.5">{s}</p></li>)}
                  </ol>
                  <blockquote className="mt-8 flex gap-3 rounded-2xl bg-sand p-5"><Quote className="shrink-0 text-clay" /><span className="font-display text-xl italic">{c.quote}</span></blockquote>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-3"><Avatar person={p} size="sm" /><span className="text-sm">Plan by <b>{p.name}</b></span></span>
                    <Button to={`/book?t=${t.id}`} size="sm" className="ml-auto">Book {t.name} <ArrowRight size={14} /></Button>
                  </div>
                </div>
              </Reveal>
            </section>
          );
        })}
        <div className="rounded-[2.5rem] bg-ink p-10 text-center text-cream sm:p-14">
          <h2 className="font-display text-5xl font-light">Your journey starts with a conversation.</h2>
          <p className="mx-auto mt-4 max-w-xl text-cream/70">30 minutes, skin analysis and a written plan. The €25 fee comes off your first treatment.</p>
          <Button to="/book?t=skin-consultation" variant="accent" size="lg" className="mt-8">Book a consultation</Button>
        </div>
      </div>
    </>
  );
}
