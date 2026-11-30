import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarPlus, CalendarClock, XCircle, MapPin, Clock, Check, Printer, Repeat, AlertTriangle, ArrowRight, Sparkles } from "lucide-react";
import { Badge, Button, Empty, Modal } from "../components/ui";
import { Avatar } from "../components/Common";
import SlotPicker from "../components/SlotPicker";
import { useStore, useToast } from "../store/store";
import { clinic } from "../data/clinic";
import { APPT_LABEL, APPT_TONE, LIVE, download, fmtDateTime, fmtDuration, fmtLong, fmtTime, hoursUntil, icsFor, isLate, isUpcoming, money, staff } from "../lib/utils";

export default function Appointment() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const [moving, setMoving] = useState(false);
  const [pick, setPick] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const a = state.appointments.find((x) => x.id === id);
  if (!a) return <div className="container-x py-20"><Empty icon={CalendarClock} title="Appointment not found" text="It may have been booked on another device." action={<Button to="/book">Book an appointment</Button>} /></div>;

  const t = catalog.treatments.find((x) => x.id === a.treatmentId);
  const p = staff(a.practitioner);
  const upcoming = isUpcoming(a);
  const late = upcoming && isLate(a);
  const course = a.courseId && state.courses.find((c) => c.id === a.courseId);
  const courseLeft = course ? course.sessions - state.appointments.filter((x) => x.courseId === course.id && LIVE(x)).length : 0;
  const isNew = params.get("new") === "1";

  const reschedule = () => {
    dispatch({ type: "appt/reschedule", id: a.id, date: pick.date, start: pick.start, practitioner: pick.free.includes(a.practitioner) ? a.practitioner : pick.free[0], lateFee: late ? clinic.lateCancelFee : 0 });
    toast(`Moved to ${fmtLong(pick.date)}, ${fmtTime(pick.start)}`);
    setMoving(false);
    setPick(null);
  };

  return (
    <div className="container-x py-10">
      {isNew && a.status === "booked" && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col items-start gap-4 rounded-[2rem] bg-sage/15 p-6 sm:flex-row sm:items-center sm:p-8">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sage text-white"><Check size={28} /></span>
          <div className="flex-1">
            <h1 className="font-display text-4xl">You're booked, {a.client.name.split(" ")[0]}!</h1>
            <p className="mt-1 text-muted">A confirmation went to {a.client.email}. We'll text {a.client.phone} the day before.</p>
          </div>
          <Button variant="dark" onClick={() => download(`dermacare-${a.id}.ics`, icsFor(a))}><CalendarPlus size={16} /> Add to calendar</Button>
        </motion.div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section className="overflow-hidden rounded-[2rem] bg-white shadow-card">
          <div className="relative">
            <img src={t?.image} alt="" className="h-48 w-full object-cover sm:h-56" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-cream">
              <div><p className="text-sm text-cream/70">Booking {a.id}</p><h2 className="font-display text-4xl leading-none">{a.name}</h2></div>
              <Badge tone={APPT_TONE[a.status]}>{APPT_LABEL[a.status]}</Badge>
            </div>
          </div>
          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">When</p>
              <p className="mt-1 font-display text-2xl">{fmtLong(a.date)}</p>
              <p className="flex items-center gap-1.5 text-muted"><Clock size={15} /> {fmtTime(a.start)} – {fmtTime(a.start + a.minutes)} · {fmtDuration(a.minutes)}</p>
              {upcoming && hoursUntil(a) < 48 && <p className="mt-2 text-sm font-semibold text-clay">In {Math.max(1, Math.round(hoursUntil(a)))} hours</p>}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">With</p>
              <div className="mt-2 flex items-center gap-3"><Avatar person={p} /><div><p className="font-semibold">{p?.name}</p><p className="text-sm text-muted">{p?.role}</p></div></div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Where</p>
              <p className="mt-1 flex gap-1.5"><MapPin size={16} className="mt-0.5 shrink-0 text-clay" /> {clinic.address}</p>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(clinic.address)}`} target="_blank" rel="noreferrer" className="link-u mt-1 inline-block text-sm">Open in maps</a>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Price</p>
              <p className="mt-1 font-display text-2xl">{money(a.price)}{a.lateFee ? <span className="ml-2 text-base text-clay">+ {money(a.lateFee)} late change fee</span> : null}</p>
              <p className="text-sm text-muted">{a.courseSession > 1 ? "Prepaid with your course" : a.courseSession === 1 ? `Course of ${course?.sessions}, paid at this visit` : "Pay at the clinic by card or cash"}</p>
              {a.addons?.length > 0 && <p className="mt-1 text-sm">Includes: {a.addons.join(", ")}</p>}
            </div>
          </div>

          {upcoming && (
            <div className="no-print flex flex-wrap gap-2 border-t border-mist p-6 sm:px-8">
              <Button variant="outline" size="sm" onClick={() => download(`dermacare-${a.id}.ics`, icsFor(a))}><CalendarPlus size={15} /> Calendar</Button>
              <Button variant="outline" size="sm" onClick={() => setMoving(true)}><CalendarClock size={15} /> Reschedule</Button>
              <Button variant="ghost" size="sm" onClick={() => setCancelling(true)}><XCircle size={15} /> Cancel</Button>
              <Button variant="ghost" size="sm" onClick={() => window.print()}><Printer size={15} /> Print</Button>
            </div>
          )}
          {a.status === "cancelled" && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mist bg-clay/5 p-6 sm:px-8">
              <p>This appointment was cancelled{a.lateFee ? ` (late cancellation fee ${money(a.lateFee)})` : ""}.</p>
              <Button size="sm" to={`/book?t=${a.treatmentId}`}>Book again</Button>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          {t && upcoming && (
            <div className="rounded-[1.75rem] bg-sand p-6">
              <h3 className="font-display text-2xl">Before you come</h3>
              <ul className="mt-4 space-y-2.5">
                {t.before.map((s) => <li key={s} className="flex gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-sage" /> {s}</li>)}
                <li className="flex gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-sage" /> Arrive 10 minutes early{a.client.first ? " to fill in your skin history" : ""}</li>
              </ul>
            </div>
          )}
          {t && a.status === "completed" && (
            <div className="rounded-[1.75rem] bg-sand p-6">
              <h3 className="font-display text-2xl">Aftercare</h3>
              <ul className="mt-4 space-y-2.5">{t.after.map((s) => <li key={s} className="flex gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-sage" /> {s}</li>)}</ul>
            </div>
          )}
          {course && (
            <div className="rounded-[1.75rem] bg-ink p-6 text-cream">
              <p className="flex items-center gap-2 text-sm text-cream/60"><Repeat size={15} /> Course {course.id}</p>
              <p className="mt-1 font-display text-2xl">{course.name} · {course.sessions} sessions</p>
              <div className="mt-4 flex gap-1.5">{Array.from({ length: course.sessions }).map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < course.sessions - courseLeft ? "bg-peach" : "bg-cream/15"}`} />)}</div>
              <p className="mt-2 text-sm text-cream/70">{courseLeft ? `${courseLeft} session${courseLeft > 1 ? "s" : ""} left to book` : "All sessions booked"}</p>
              {courseLeft > 0 && <Button to={`/book?credit=${course.id}`} variant="accent" size="sm" className="mt-4">Book next session <ArrowRight size={14} /></Button>}
            </div>
          )}
          {a.quiz && <p className="flex gap-2 rounded-2xl bg-peach/25 p-4 text-sm"><Sparkles size={16} className="shrink-0 text-clay" /> Your skin quiz results were shared with {p?.name.split(" ")[0] === "Dr." ? p.name : p?.name.split(" ")[0]}.</p>}
          <div className="rounded-[1.75rem] bg-white p-6 shadow-card">
            <h3 className="font-semibold">History</h3>
            <ol className="mt-3 space-y-2 text-sm">
              {a.history.map((h, i) => <li key={i} className="flex justify-between gap-3"><span className="capitalize">{APPT_LABEL[h.status] || h.status}</span><span className="text-muted">{fmtDateTime(h.at)}</span></li>)}
            </ol>
            <Link to="/account" className="link-u mt-4 inline-block text-sm">All my visits</Link>
          </div>
        </aside>
      </div>

      <Modal open={moving} onClose={() => { setMoving(false); setPick(null); }} label="Reschedule" wide>
        <div className="p-6 sm:p-8">
          <h2 className="font-display text-3xl">Choose a new time</h2>
          <p className="mt-1 text-sm text-muted">{a.name} · {fmtDuration(a.minutes)} · with {p?.name} or anyone free</p>
          {late && <p className="mt-4 flex gap-2 rounded-xl bg-clay/10 p-3 text-sm text-clay"><AlertTriangle size={16} className="shrink-0" /> Less than {clinic.lateCancelHours} hours to go: moving now adds a €{clinic.lateCancelFee} late change fee.</p>}
          <div className="mt-6">{t && <SlotPicker treatment={t} minutes={a.minutes} appointments={state.appointments} ignoreId={a.id} value={pick} onPick={setPick} initialDate={a.date} />}</div>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setMoving(false)}>Keep current time</Button>
            <Button disabled={!pick} onClick={reschedule}>Move appointment</Button>
          </div>
        </div>
      </Modal>

      <Modal open={cancelling} onClose={() => setCancelling(false)} label="Cancel appointment">
        <div className="p-6 sm:p-8">
          <h2 className="font-display text-3xl">Cancel this appointment?</h2>
          <p className="mt-2 text-muted">{a.name} on {fmtLong(a.date)} at {fmtTime(a.start)}.</p>
          {late ? <p className="mt-4 flex gap-2 rounded-xl bg-clay/10 p-3 text-sm text-clay"><AlertTriangle size={16} className="shrink-0" /> It's less than {clinic.lateCancelHours} hours away, so a €{clinic.lateCancelFee} late cancellation fee applies.</p> : <p className="mt-4 rounded-xl bg-sage/15 p-3 text-sm">Free cancellation: no fee.</p>}
          {course && <p className="mt-3 text-sm text-muted">The session goes back to your course credits.</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelling(false)}>Keep it</Button>
            <Button onClick={() => { dispatch({ type: "appt/status", id: a.id, status: "cancelled", lateFee: late ? clinic.lateCancelFee : 0 }); setCancelling(false); toast("Appointment cancelled"); }}>Yes, cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
