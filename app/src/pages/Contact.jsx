import { useState } from "react";
import { ChevronDown, Send, CheckCircle2, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { clinic, faqs } from "../data/clinic";
import { validate, validators } from "../lib/utils";

const topics = ["A question about a treatment", "My booking", "A shop order", "Gift cards", "Something else"];

export default function Contact() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: state.profile.name || "", email: state.profile.email || "", topic: topics[0], message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-light sm:text-6xl">Contact & FAQ</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5 rounded-[1.75rem] bg-ink p-6 text-cream sm:p-8">
          <p className="flex gap-3"><MapPin className="shrink-0 text-peach" /> {clinic.address}</p>
          <p className="flex gap-3"><Phone className="shrink-0 text-peach" /> <a href={clinic.phoneHref} className="hover:text-peach">{clinic.phone}</a></p>
          <p className="flex gap-3"><Mail className="shrink-0 text-peach" /> <a href={`mailto:${clinic.email}`} className="break-all hover:text-peach">{clinic.email}</a></p>
          <div className="flex gap-3"><Clock className="shrink-0 text-peach" /><ul className="flex-1 space-y-1">{clinic.hoursLabel.map(([d, h]) => <li key={d} className="flex justify-between gap-4"><span>{d}</span><span className="text-cream/70">{h}</span></li>)}</ul></div>
          <iframe title="Map of Dermacare in Prizren" className="h-56 w-full rounded-2xl border-0 grayscale" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=20.725%2C42.205%2C20.755%2C42.222&layer=mapnik" />
        </div>
        <div className="rounded-[1.75rem] bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-12 text-center"><CheckCircle2 size={48} className="mx-auto text-sage" /><p className="mt-4 font-display text-3xl">Thank you!</p><p className="text-muted">We reply within one working day.</p><Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button></div>
          ) : (
            <form
              noValidate
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const errs = validate(f, { name: validators.name, email: validators.email, message: (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (10+ characters).") });
                setErrors(errs);
                if (Object.keys(errs).length) return;
                dispatch({ type: "message", message: { id: newRef("M-"), ...f, at: Date.now() } });
                setSent(true);
                setF({ ...f, message: "" });
                toast("Message sent");
              }}
            >
              <h2 className="font-display text-3xl sm:col-span-2">Send us a message</h2>
              <Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
              <Field className="sm:col-span-2" as="select" label="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{topics.map((t) => <option key={t}>{t}</option>)}</Field>
              <Field className="sm:col-span-2" as="textarea" label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} error={errors.message} />
              <div className="sm:col-span-2"><Button type="submit"><Send size={16} /> Send message</Button></div>
            </form>
          )}
        </div>
      </div>
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="font-display text-5xl font-light">Frequently asked</h2>
        <div className="divide-y divide-mist border-y border-mist">
          {faqs.map((q, n) => (
            <div key={q.q}>
              <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-xl">{q.q}<ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} /></button>
              {open === n && <p className="pb-5 text-muted">{q.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
