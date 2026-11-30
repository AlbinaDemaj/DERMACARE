import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clock, Sparkles, Users, CalendarDays, AlertTriangle, BadgePercent } from "lucide-react";
import { Badge, Button, Field } from "../components/ui";
import { Avatar } from "../components/Common";
import { useStore, useToast, newRef } from "../store/store";
import { addons, categories, clinic } from "../data/clinic";
import { LIVE, coursePrice, fmtDate, fmtDuration, fmtLong, fmtTime, isoDate, money, openDates, qualified, slotsFor, staff, validate, validators } from "../lib/utils";

const STEPS = ["Treatment", "Specialist", "Date & time", "Your details"];
const CONSULT = "skin-consultation";
const CONSULT_CREDIT = 25;

/** A consultation from the last 30 days whose fee hasn't been credited yet. */
function consultCredit(appointments, email) {
  if (!email) return null;
  const mail = email.trim().toLowerCase();
  const since = Date.now() - 30 * 86400000;
  const used = new Set(appointments.filter((a) => a.creditFrom && LIVE(a)).map((a) => a.creditFrom));
  return appointments.find((a) => a.treatmentId === CONSULT && LIVE(a) && a.status !== "no-show" && a.client.email === mail && a.createdAt > since && !used.has(a.id)) || null;
}

export default function Book() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const creditCourse = state.courses.find((c) => c.id === params.get("credit"));
  const bookable = catalog.treatments.filter((t) => !t.disabled);

  const [step, setStep] = useState(() => (creditCourse ? 1 : params.get("t") && bookable.some((t) => t.id === params.get("t")) ? (params.get("d") ? 2 : 1) : 0));
  const [tid, setTid] = useState(creditCourse?.treatmentId || params.get("t") || "");
  const t = bookable.find((x) => x.id === tid) || catalog.treatments.find((x) => x.id === tid && creditCourse);
  const [course, setCourse] = useState(() => {
    const n = Number(params.get("course"));
    return n > 1 ? n : 1;
  });
  const [extra, setExtra] = useState([]);
  const [who, setWho] = useState(params.get("p") || "any");
  const dates = useMemo(() => openDates(28), []);
  const [date, setDate] = useState(params.get("d") && dates.includes(params.get("d")) ? params.get("d") : dates[0]);
  const [start, setStart] = useState(null);
  const [f, setF] = useState({ name: state.profile.name || "", email: state.profile.email || "", phone: state.profile.phone || "", first: state.appointments.length ? "no" : "yes", notes: "", consent: false, shareQuiz: Boolean(state.quiz) });
  const [errors, setErrors] = useState({});

  // keep choices valid when the treatment changes
  useEffect(() => {
    if (!t) return;
    if (who !== "any" && !qualified(t).some((p) => p.id === who)) setWho("any");
    if (course > 1 && !t.course?.[course]) setCourse(1);
    setExtra((x) => x.filter((id) => addons.find((a) => a.id === id)?.for.includes(t.category)));
  }, [tid]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosenAddons = addons.filter((a) => extra.includes(a.id));
  const minutes = (t?.duration || 0) + chosenAddons.reduce((s, a) => s + a.minutes, 0);
  const slotsByDate = useMemo(() => {
    if (!t) return {};
    return Object.fromEntries(dates.map((d) => [d, slotsFor({ treatment: t, minutes, who, dateIso: d, appointments: state.appointments })]));
  }, [t, minutes, who, dates, state.appointments]);
  const daySlots = slotsByDate[date] || [];
  const freeCount = (d) => (slotsByDate[d] || []).filter((s) => s.available).length;
  const nextFreeDate = dates.find((d) => d > date && freeCount(d) > 0);

  useEffect(() => {
    if (start != null && !daySlots.find((s) => s.start === start)?.available) setStart(null);
  }, [daySlots, start]);
  // Open on the first day that still has room (e.g. after closing time, today is full).
  useEffect(() => {
    if (t && !freeCount(date)) {
      const first = dates.find((d) => d >= date && freeCount(d) > 0) || dates.find((d) => freeCount(d) > 0);
      if (first) setDate(first);
    }
  }, [tid, who, minutes]); // eslint-disable-line react-hooks/exhaustive-deps

  const credit = t && t.id !== CONSULT && !creditCourse ? consultCredit(state.appointments, f.email) : null;
  const base = creditCourse ? 0 : t ? coursePrice(t, course) : 0;
  const addonTotal = chosenAddons.reduce((s, a) => s + a.price, 0);
  const total = Math.max(0, base + addonTotal - (credit ? CONSULT_CREDIT : 0));
  const remainingCredits = creditCourse ? creditCourse.sessions - state.appointments.filter((a) => a.courseId === creditCourse.id && LIVE(a)).length : 0;

  const canNext = [Boolean(t), true, start != null, true][step];
  const next = () => setStep((s) => Math.min(3, s + 1));

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(f, { name: validators.name, email: validators.email, phone: validators.phone, consent: (v) => (v ? "" : "Please accept the cancellation policy.") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // Someone may have taken the slot in another tab: check again.
    const fresh = slotsFor({ treatment: t, minutes, who, dateIso: date, appointments: state.appointments }).find((s) => s.start === start);
    if (!fresh?.available) {
      toast("Sorry, that time was just taken. Please pick another.", "error");
      setStart(null);
      setStep(2);
      return;
    }
    const email = f.email.trim().toLowerCase();
    const id = newRef("DC-");
    const courseRec = !creditCourse && course > 1 ? { id: newRef("CRS-"), treatmentId: t.id, name: t.name, sessions: course, price: base, email, createdAt: Date.now() } : null;
    const appt = {
      id,
      treatmentId: t.id,
      name: t.name,
      addons: chosenAddons.map((a) => a.label),
      minutes,
      price: total,
      practitioner: who === "any" ? fresh.free[0] : who,
      date,
      start,
      client: { name: f.name.trim(), email, phone: f.phone.trim(), first: f.first === "yes", notes: f.notes.trim() },
      quiz: f.shareQuiz && state.quiz ? { skin: state.quiz.skin, sensitive: state.quiz.sensitive, concerns: state.quiz.concerns } : null,
      courseId: creditCourse?.id || courseRec?.id || null,
      courseSession: creditCourse ? creditCourse.sessions - remainingCredits + 1 : courseRec ? 1 : null,
      creditFrom: credit?.id || null,
      status: "booked",
      createdAt: Date.now(),
      history: [{ status: "booked", at: Date.now() }],
    };
    dispatch({ type: "appt/book", appt, course: courseRec, profile: { name: f.name.trim(), email, phone: f.phone.trim() } });
    navigate(`/appointment/${id}?new=1`);
  };

  const groups = [["Morning", 0, 12 * 60], ["Afternoon", 12 * 60, 16 * 60], ["Evening", 16 * 60, 24 * 60]];

  if (creditCourse && remainingCredits <= 0) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-5xl">All sessions are booked</h1>
        <p className="mt-3 text-muted">Every session of your {creditCourse.name} course already has an appointment.</p>
        <Button to="/account" className="mt-8">Go to My visits</Button>
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-light sm:text-6xl">Book an appointment</h1>
      <p className="mt-2 text-muted">Free cancellation up to {clinic.lateCancelHours} hours before. Pay at the clinic.</p>

      <ol className="mt-8 flex gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="Booking steps">
        {STEPS.map((s, i) => (
          <li key={s} className="shrink-0">
            <button type="button" disabled={i > step || (creditCourse && i === 0)} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${i === step ? "bg-ink text-cream" : i < step ? "bg-sage/15 text-ink hover:bg-sage/25" : "bg-white text-muted shadow-card"}`}>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i < step ? "bg-sage text-white" : i === step ? "bg-peach text-ink" : "bg-sand"}`}>{i < step ? <Check size={13} /> : i + 1}</span>{s}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          {/* 1. treatment */}
          {step === 0 && (
            <section aria-label="Choose a treatment">
              {categories.map((c) => {
                const list = bookable.filter((x) => x.category === c.id);
                if (!list.length) return null;
                return (
                  <div key={c.id} className="mb-8">
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-muted">{c.label}</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {list.map((x) => (
                        <button key={x.id} type="button" aria-pressed={tid === x.id} onClick={() => setTid(x.id)}
                          className={`flex gap-4 rounded-2xl border-2 bg-white p-3 text-left transition ${tid === x.id ? "border-ink shadow-card" : "border-transparent shadow-card hover:border-ink/20"}`}>
                          <img src={x.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2"><b className="leading-tight">{x.name}</b><span className="shrink-0 font-semibold">{money(x.price)}</span></span>
                            <span className="mt-1 flex items-center gap-1 text-sm text-muted"><Clock size={13} /> {fmtDuration(x.duration)}</span>
                            {x.consultFirst && <span className="mt-1 block text-xs text-clay">Consultation needed first time</span>}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
              {t && (t.course || addons.some((a) => a.for.includes(t.category))) && (
                <div className="grid gap-6 rounded-[1.75rem] bg-sand p-6 md:grid-cols-2">
                  {t.course && (
                    <div>
                      <h3 className="font-display text-2xl">Sessions</h3>
                      <div className="mt-3 space-y-2">
                        {[1, ...Object.keys(t.course).map(Number)].map((n) => (
                          <label key={n} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 ${course === n ? "border-ink" : "border-transparent"}`}>
                            <span className="flex items-center gap-3"><input type="radio" name="course" checked={course === n} onChange={() => setCourse(n)} className="accent-[#B8613D]" /> {n === 1 ? "Single session" : `Course of ${n}`}</span>
                            <span className="text-right text-sm">{money(coursePrice(t, n))}{n > 1 && <span className="block text-xs text-sage">save {t.course[n]}%</span>}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  {addons.some((a) => a.for.includes(t.category)) && (
                    <div>
                      <h3 className="font-display text-2xl">Add-ons</h3>
                      <div className="mt-3 space-y-2">
                        {addons.filter((a) => a.for.includes(t.category)).map((a) => (
                          <label key={a.id} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 ${extra.includes(a.id) ? "border-ink" : "border-transparent"}`}>
                            <span className="flex items-center gap-3"><input type="checkbox" checked={extra.includes(a.id)} onChange={() => setExtra((x) => (x.includes(a.id) ? x.filter((y) => y !== a.id) : [...x, a.id]))} className="accent-[#B8613D]" /> {a.label}</span>
                            <span className="shrink-0 text-sm">+{money(a.price)} · {a.minutes} min</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* 2. specialist */}
          {step === 1 && t && (
            <section aria-label="Choose a specialist" className="grid gap-3 sm:grid-cols-2">
              {creditCourse && <p className="rounded-2xl bg-sage/15 p-4 text-sm sm:col-span-2">Booking session {creditCourse.sessions - remainingCredits + 1} of {creditCourse.sessions} from your {creditCourse.name} course. Already paid.</p>}
              {[{ id: "any", name: "Any specialist", role: "Most availability: we'll match you with whoever is free", initials: <Users size={20} />, tone: "#E7DCD0" }, ...qualified(t)].map((p) => (
                <button key={p.id} type="button" aria-pressed={who === p.id} onClick={() => setWho(p.id)} className={`flex items-center gap-4 rounded-2xl border-2 bg-white p-5 text-left shadow-card transition ${who === p.id ? "border-ink" : "border-transparent hover:border-ink/20"}`}>
                  <Avatar person={p} />
                  <span><b className="block">{p.name}</b><span className="text-sm text-muted">{p.role}</span>{p.days && <span className="mt-1 block text-xs text-muted">Works {p.days.map((d) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]).join(", ")}</span>}</span>
                </button>
              ))}
            </section>
          )}

          {/* 3. date & time */}
          {step === 2 && t && (
            <section aria-label="Choose a date and time">
              <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar" role="listbox" aria-label="Date">
                {dates.map((d) => {
                  const n = freeCount(d);
                  return (
                    <button key={d} type="button" role="option" aria-selected={date === d} onClick={() => setDate(d)} className={`flex w-[74px] shrink-0 flex-col items-center rounded-2xl py-3 transition ${date === d ? "bg-ink text-cream" : "bg-white shadow-card hover:bg-sand"} ${n ? "" : "opacity-50"}`}>
                      <span className="text-xs uppercase tracking-widest">{d === isoDate(new Date()) ? "Today" : fmtDate(d, { weekday: "short" })}</span>
                      <span className="font-display text-3xl">{fmtDate(d, { day: "numeric" })}</span>
                      <span className="text-[11px]">{fmtDate(d, { month: "short" })}</span>
                      <span className={`mt-1 text-[11px] ${date === d ? "text-peach" : n ? "text-sage" : "text-muted"}`}>{n ? `${n} free` : "Full"}</span>
                    </button>
                  );
                })}
              </div>
              <h2 className="mt-6 font-display text-3xl">{fmtLong(date)}</h2>
              {daySlots.some((s) => s.available) ? (
                groups.map(([label, from, to]) => {
                  const list = daySlots.filter((s) => s.start >= from && s.start < to);
                  if (!list.length) return null;
                  return (
                    <div key={label} className="mt-5">
                      <p className="mb-2 text-sm font-semibold text-muted">{label}</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                        {list.map((s) => (
                          <button key={s.start} type="button" disabled={!s.available} aria-pressed={start === s.start} onClick={() => setStart(s.start)}
                            className={`h-11 rounded-xl text-sm font-semibold tabular-nums transition disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted/50 disabled:line-through ${start === s.start ? "bg-clay text-white" : "bg-white shadow-card hover:bg-sand"}`}>
                            {fmtTime(s.start)}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="mt-5 rounded-2xl bg-sand p-6">
                  <p className="font-semibold">No free times on this day{who !== "any" ? ` with ${staff(who).name}` : ""}.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {nextFreeDate && <Button size="sm" onClick={() => setDate(nextFreeDate)}>Next available: {fmtDate(nextFreeDate)}</Button>}
                    {who !== "any" && <Button size="sm" variant="outline" onClick={() => setWho("any")}>Try any specialist</Button>}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 4. details */}
          {step === 3 && t && (
            <form id="book-form" noValidate onSubmit={submit} className="grid gap-4 rounded-[1.75rem] bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8">
              <Field label="Full name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
              <Field label="Phone" type="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={errors.phone} hint="For a reminder the day before" />
              <Field className="sm:col-span-2" label="Email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
              <fieldset className="sm:col-span-2">
                <legend className="mb-1.5 text-sm font-semibold text-ink/80">Is this your first visit to Dermacare?</legend>
                <div className="flex gap-2">{[["yes", "Yes, first time"], ["no", "I've been before"]].map(([v, l]) => <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm ${f.first === v ? "border-ink bg-ink/5" : "border-ink/15"}`}><input type="radio" name="first" checked={f.first === v} onChange={() => setF({ ...f, first: v })} className="accent-[#B8613D]" /> {l}</label>)}</div>
              </fieldset>
              <Field className="sm:col-span-2" as="textarea" label="Anything we should know? (optional)" placeholder="Allergies, medication, pregnancy, recent treatments…" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
              {state.quiz && (
                <label className="flex items-start gap-3 rounded-xl bg-peach/25 p-4 text-sm sm:col-span-2">
                  <input type="checkbox" checked={f.shareQuiz} onChange={(e) => setF({ ...f, shareQuiz: e.target.checked })} className="mt-0.5 accent-[#B8613D]" />
                  <span><Sparkles size={14} className="mr-1 inline text-clay" />Share my skin quiz results with my therapist ({state.quiz.skin} skin{state.quiz.sensitive ? ", sensitive" : ""}).</span>
                </label>
              )}
              <div className="sm:col-span-2">
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} aria-describedby="consent-note" className="mt-0.5 accent-[#B8613D]" />
                  <span>I understand I can cancel or move for free up to {clinic.lateCancelHours} hours before; later changes or no-shows cost €{clinic.lateCancelFee}.</span>
                </label>
                {errors.consent && <p id="consent-note" className="mt-1.5 text-sm text-clay">{errors.consent}</p>}
              </div>
            </form>
          )}

          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 0 && !(creditCourse && step === 1) ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</Button> : <span />}
            {step < 3 ? <Button onClick={next} disabled={!canNext}>Continue <ArrowRight size={16} /></Button> : <Button type="submit" form="book-form" size="lg">Confirm booking <Check size={18} /></Button>}
          </div>
        </div>

        {/* summary */}
        <aside className="h-fit rounded-[1.75rem] bg-ink p-6 text-cream lg:sticky lg:top-28" aria-label="Booking summary">
          <h2 className="font-display text-2xl">Your booking</h2>
          {!t ? (
            <p className="mt-4 text-cream/60">Choose a treatment to begin.</p>
          ) : (
            <>
              <div className="mt-5 flex gap-4">
                <img src={t.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                <div><p className="font-semibold">{t.name}</p><p className="text-sm text-cream/60">{fmtDuration(minutes)}{course > 1 ? ` · course of ${course}` : ""}</p></div>
              </div>
              <dl className="mt-5 space-y-3 border-t border-cream/10 pt-5 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-cream/60">Specialist</dt><dd className="text-right">{who === "any" ? "Any available" : staff(who)?.name}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-cream/60">When</dt><dd className="text-right">{start != null ? `${fmtDate(date)}, ${fmtTime(start)}–${fmtTime(start + minutes)}` : "Not chosen yet"}</dd></div>
                {chosenAddons.map((a) => <div key={a.id} className="flex justify-between gap-4"><dt className="text-cream/60">+ {a.label}</dt><dd>{money(a.price)}</dd></div>)}
                {creditCourse && <div className="flex justify-between gap-4"><dt className="text-cream/60">Course session</dt><dd>Prepaid</dd></div>}
                {credit && <div className="flex justify-between gap-4 text-peach"><dt className="flex items-center gap-1"><BadgePercent size={14} /> Consultation credit</dt><dd>−{money(CONSULT_CREDIT)}</dd></div>}
              </dl>
              <div className="mt-5 flex items-baseline justify-between border-t border-cream/10 pt-5"><span className="text-cream/60">Pay at clinic</span><span className="font-display text-4xl">{money(total)}</span></div>
              {t.consultFirst && f.first === "yes" && <p className="mt-4 flex gap-2 rounded-xl bg-cream/10 p-3 text-xs text-cream/80"><AlertTriangle size={14} className="shrink-0 text-peach" /> First laser visits start with a patch test. If we haven't met, consider <button type="button" className="underline" onClick={() => { setTid(CONSULT); setCourse(1); setStep(1); }}>a consultation</button> first.</p>}
              <p className="mt-4 flex items-center gap-2 text-xs text-cream/50"><CalendarDays size={14} /> Free changes until {clinic.lateCancelHours}h before</p>
            </>
          )}
        </aside>
      </div>
      {step === 0 && !t && <p className="mt-6 text-sm text-muted">Not sure? <Link to="/skin-quiz" className="font-semibold text-clay underline">Take the skin quiz</Link> or <button type="button" className="font-semibold text-clay underline" onClick={() => setTid(CONSULT)}>book a consultation</button>. <Badge tone="green">fee credited later</Badge></p>}
    </div>
  );
}
