import { useState } from "react";
import { ShieldCheck, Microscope, Leaf, HeartHandshake, X } from "lucide-react";
import { Button, PageHeader, Reveal, SectionTitle } from "../components/ui";
import { Avatar } from "../components/Common";
import { gallery, team } from "../data/clinic";
import { shortName } from "../lib/utils";

export default function About() {
  const [zoom, setZoom] = useState(null);
  return (
    <>
      <PageHeader eyebrow="The clinic" title="Advanced care, personal attention" intro="Dermacare opened in Prizren in 2016 with one treatment room and one idea: every client gets a plan made for their skin, not a menu." image="./images/clinic-room.webp" />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-2">
        <div className="space-y-5 text-lg leading-relaxed text-muted">
          <p className="font-display text-3xl leading-snug text-ink">We combine medical-grade treatments with the warmth of a spa, so you feel looked after and see real change.</p>
          <p>Every plan is led by our dermatologist, Dr. Arbëresha Gashi, and carried out by therapists who specialise in one area each: lasers, advanced skin and facials.</p>
          <p>We'd rather do fewer treatments, well. That means honest advice about what will and won't help, clear prices, and home care that supports what we do in the clinic.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[[ShieldCheck, "Doctor-led", "Every laser and peel protocol is set by a dermatologist."], [Microscope, "Measured", "Skin analysis photos at each step, so progress is visible."], [Leaf, "Gentle", "Natural, vegan home care with bioactive ingredients."], [HeartHandshake, "Honest", "If a treatment won't help, we'll tell you."]].map(([Icon, t, d]) => (
            <div key={t} className="rounded-[1.5rem] bg-white p-5 shadow-card"><Icon className="text-clay" /><p className="mt-3 font-display text-xl">{t}</p><p className="mt-1 text-sm text-muted">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="bg-sand py-16">
        <div className="container-x">
          <SectionTitle eyebrow="Our people" title="Meet the team" />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {team.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.05}>
                <article className="flex gap-5 rounded-[1.75rem] bg-white p-6 shadow-card">
                  <Avatar person={p} size="lg" />
                  <div>
                    <h3 className="font-display text-2xl">{p.name}</h3>
                    <p className="text-sm font-semibold text-clay">{p.role} · {p.years} years</p>
                    <p className="mt-2 text-muted">{p.bio}</p>
                    <Button to={`/book?p=${p.id}`} size="sm" variant="outline" className="mt-4">Book with {shortName(p)}</Button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <SectionTitle eyebrow="Gallery" title="Inside Dermacare" />
        <div className="mt-10 columns-2 gap-4 md:columns-3 [&>*]:mb-4">
          {gallery.map((g) => (
            <button key={g.src} type="button" onClick={() => setZoom(g)} className="block w-full overflow-hidden rounded-[1.5rem]" aria-label={`Enlarge: ${g.alt}`}>
              <img src={g.src} alt={g.alt} loading="lazy" className="w-full transition duration-700 hover:scale-105" />
            </button>
          ))}
        </div>
      </section>
      {zoom && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-4" role="dialog" aria-modal="true" aria-label={zoom.alt} onClick={() => setZoom(null)}>
          <button type="button" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink" aria-label="Close"><X /></button>
          <img src={zoom.src} alt={zoom.alt} className="max-h-[88vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </>
  );
}
