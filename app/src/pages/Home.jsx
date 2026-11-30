import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, CalendarCheck, ClipboardList, HeartHandshake, Leaf, FlaskConical, Recycle, Rabbit, Quote, Star } from "lucide-react";
import { Button, Reveal, SectionTitle } from "../components/ui";
import { Avatar, ProductCard, TreatmentCard } from "../components/Common";
import { useStore } from "../store/store";
import { caseStudies, concerns, gallery, team, testimonials } from "../data/clinic";
import { fmtDate, fmtTime, isoDate, openDates, shortName, slotsFor, staff } from "../lib/utils";

const ease = [0.22, 1, 0.36, 1];

function useNextFree(treatment, appointments) {
  return useMemo(() => {
    if (!treatment) return null;
    for (const d of openDates(10)) {
      const s = slotsFor({ treatment, minutes: treatment.duration, dateIso: d, appointments }).find((x) => x.available);
      if (s) return { date: d, start: s.start };
    }
    return null;
  }, [treatment, appointments]);
}

export default function Home() {
  const { state, catalog } = useStore();
  const hydra = catalog.treatments.find((t) => t.id === "hydrafacial");
  const next = useNextFree(hydra, state.appointments);
  const popular = catalog.treatments.filter((t) => t.popular && t.category !== "consultation");
  const best = catalog.products.filter((p) => p.bestseller || p.isNew).slice(0, 4);

  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="container-x grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-14">
          <div>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="inline-flex items-center gap-2 rounded-full bg-sand px-4 py-2 text-sm font-semibold">
              <span className="h-2 w-2 rounded-full bg-sage" /> Dermatologist-led skin clinic in Prizren
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.08, ease }} className="mt-6 font-display text-[clamp(3rem,7vw,6.2rem)] font-light leading-[0.95] tracking-tight">
              Skin that feels <em className="font-normal text-clay">like yours</em> again.
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.16, ease }} className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Advanced treatments and a plan built around your skin: HydraFacial, laser, microneedling and medical peels, with home care that makes results last.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.24, ease }} className="mt-8 flex flex-wrap gap-3">
              <Button to="/book" size="lg">Book an appointment <ArrowRight size={18} /></Button>
              <Button to="/skin-quiz" size="lg" variant="outline"><Sparkles size={18} /> 2-minute skin quiz</Button>
            </motion.div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm">
              <div className="flex -space-x-3">{team.map((p) => <span key={p.id} className="rounded-full ring-4 ring-cream"><Avatar person={p} /></span>)}</div>
              <div>
                <p className="flex items-center gap-1 font-semibold"><Star size={15} className="fill-peach text-peach" /> 4.9 from 640 reviews</p>
                <p className="text-muted">4 specialists · 35 years of combined experience</p>
              </div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease }} className="relative mx-auto w-full max-w-[560px]">
            <div className="overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] bg-peach">
              <img src="./images/hero.webp" alt="Woman with a hydrating sheet mask on a peach background" className="aspect-[4/5] w-full animate-kenburns object-cover" />
            </div>
            {next && (
              <Link to={`/book?t=hydrafacial&d=${next.date}`} className="absolute -left-2 bottom-16 flex animate-float items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-lift backdrop-blur sm:-left-10">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage/15 text-sage"><CalendarCheck size={20} /></span>
                <span className="text-sm leading-tight">
                  <span className="block text-muted">Next free HydraFacial</span>
                  <b className="text-base">{next.date === isoDate(new Date()) ? "Today" : fmtDate(next.date)}, {fmtTime(next.start)}</b>
                </span>
              </Link>
            )}
            <div className="absolute -right-2 top-14 rounded-2xl bg-ink px-5 py-4 text-cream shadow-lift sm:-right-6">
              <p className="font-display text-4xl">12k+</p>
              <p className="text-xs uppercase tracking-widest text-cream/60">treatments since 2016</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* concerns */}
      <section className="border-y border-mist bg-white/60 py-10">
        <div className="container-x flex flex-col gap-5 lg:flex-row lg:items-center">
          <p className="shrink-0 font-display text-2xl">What would you like to work on?</p>
          <div className="flex flex-wrap gap-2">
            {concerns.map((c) => <Link key={c.id} to={`/treatments?concern=${c.id}`} className="rounded-full border border-ink/15 px-4 py-2 text-sm transition hover:border-ink hover:bg-ink hover:text-cream">{c.label}</Link>)}
          </div>
        </div>
      </section>

      {/* signature treatments */}
      <section className="container-x py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Most requested" title="Signature treatments" intro="Every treatment starts with a skin check and ends with SPF and a plan for home." />
          <Button to="/treatments" variant="outline">All treatments <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((t, i) => <Reveal key={t.id} delay={i * 0.06}><TreatmentCard t={t} compact /></Reveal>)}
        </div>
      </section>

      {/* how it works */}
      <section className="bg-ink py-20 text-cream lg:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <img src="./images/consult.webp" alt="A therapist performing a facial in a treatment room" className="aspect-[4/5] w-full rounded-[2rem] object-cover lg:max-w-md" />
          </Reveal>
          <div>
            <SectionTitle light eyebrow="How it works" title="A plan, not a one-off." intro="Real change in the skin takes a few sessions and the right routine at home. We map the whole journey with you." />
            <ol className="mt-10 space-y-6">
              {[
                [ClipboardList, "Consult & analyse", "A 30-minute consultation with polarised-light skin analysis. The fee comes off your first treatment."],
                [CalendarCheck, "Treat in a course", "We book the treatments in the right order and spacing, with up to 15% off for courses."],
                [HeartHandshake, "Support at home", "A simple routine with products that match your treatments, and a check-in after every session."],
              ].map(([Icon, title, text], i) => (
                <Reveal key={title} delay={i * 0.08}>
                  <li className="flex gap-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-peach text-ink"><Icon size={20} /></span>
                    <div><p className="font-display text-2xl">{title}</p><p className="mt-1 text-cream/70">{text}</p></div>
                  </li>
                </Reveal>
              ))}
            </ol>
            <Button to="/book?t=skin-consultation" variant="accent" className="mt-10">Book a consultation · €25</Button>
          </div>
        </div>
      </section>

      {/* quiz CTA */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid overflow-hidden rounded-[2.5rem] bg-peach lg:grid-cols-2">
          <div className="p-8 sm:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em]">Free · 2 minutes</p>
            <h2 className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl">Not sure where to start?</h2>
            <p className="mt-5 max-w-md text-lg text-ink/75">Six questions about your skin and lifestyle. You get your skin type, the treatments that fit, and a morning and evening routine you can shop in one click.</p>
            {state.quiz ? (
              <div className="mt-8 flex flex-wrap gap-3"><Button to="/skin-quiz" variant="dark">See my results</Button><Button to="/skin-quiz?retake=1" variant="outline">Retake</Button></div>
            ) : (
              <Button to="/skin-quiz" variant="dark" size="lg" className="mt-8"><Sparkles size={18} /> Start the skin quiz</Button>
            )}
          </div>
          <img src="./images/routine.webp" alt="Woman applying cream in a towel turban" className="h-full max-h-[520px] w-full object-cover" loading="lazy" />
        </div>
      </section>

      {/* shop */}
      <section className="bg-sand py-20 lg:py-28">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow="The clinic shop" title="Take the clinic home" intro="Natural skincare with bioactive ingredients, chosen by our therapists to support every treatment." />
            <Button to="/shop" variant="outline">Shop all <ArrowRight size={16} /></Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 border-y border-ink/10 py-6 text-sm sm:grid-cols-4">
            {[[Leaf, "Natural ingredients"], [Rabbit, "Vegan & cruelty-free"], [FlaskConical, "Clinically tested"], [Recycle, "Recyclable packaging"]].map(([Icon, l]) => <p key={l} className="flex items-center gap-2 font-semibold"><Icon size={18} className="text-sage" /> {l}</p>)}
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {best.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* results */}
      <section className="container-x py-20 lg:py-28">
        <SectionTitle eyebrow="Case studies" title="Real plans, real progress" intro="How three clients reached their goals: the treatments, the timing and the home routine." />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {caseStudies.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.06}>
              <Link to={`/results#${c.id}`} className="group block">
                <div className="overflow-hidden rounded-[1.75rem]"><img src={c.image} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
                <p className="mt-4 text-sm text-muted">{c.sessions} sessions · {c.weeks} weeks · with {shortName(staff(c.by))}</p>
                <p className="mt-1 font-display text-2xl group-hover:text-clay">{c.title}</p>
                <p className="mt-1 font-semibold text-sage">{c.metrics[0][0]}: {c.metrics[0][1]}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* team */}
      <section className="border-t border-mist py-20 lg:py-28">
        <div className="container-x">
          <SectionTitle eyebrow="Our people" title="The specialists" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((p) => (
              <div key={p.id} className="rounded-[1.75rem] bg-white p-6 shadow-card">
                <Avatar person={p} size="lg" />
                <p className="mt-5 font-display text-2xl leading-tight">{p.name}</p>
                <p className="text-sm font-semibold text-clay">{p.role}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.bio}</p>
                <Link to={`/book?p=${p.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:text-clay">Book with {shortName(p)} <ArrowRight size={14} /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* testimonials */}
      <section className="bg-ink py-20 text-cream lg:py-24">
        <div className="container-x">
          <SectionTitle light eyebrow="Kind words" title="What clients say" />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-[1.75rem] bg-cream/[.06] p-6 ring-1 ring-cream/10">
                <Quote className="text-peach" />
                <blockquote className="mt-4 flex-1 leading-relaxed text-cream/85">{t.text}</blockquote>
                <figcaption className="mt-5 text-sm"><b>{t.name}</b> <span className="text-cream/55">· {t.treatment}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* gallery */}
      <section className="container-x pt-20 lg:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="The clinic" title="Calm, clean and unhurried" />
          <Button to="/about" variant="outline">About the clinic <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {gallery.slice(0, 6).map((g, i) => <img key={g.src} src={g.src} alt={g.alt} loading="lazy" className={`w-full rounded-[1.5rem] object-cover ${i === 0 ? "row-span-2 h-full" : "aspect-[4/3]"}`} />)}
        </div>
      </section>
    </>
  );
}
