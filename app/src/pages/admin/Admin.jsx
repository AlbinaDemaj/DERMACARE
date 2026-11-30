import { useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { CalendarDays, CalendarRange, ClipboardList, Users, Package, Gift, Tags, Mail, Database, LogOut, Lock, ExternalLink, Plus, Search, Check, UserCheck, XCircle, Ban, CalendarClock, Sparkles, Menu, X } from "lucide-react";
import { Badge, Button, Empty, Field, Modal } from "../../components/ui";
import { Avatar, Logo } from "../../components/Common";
import SlotPicker from "../../components/SlotPicker";
import { useStore, useToast, newRef } from "../../store/store";
import { clinic, products as baseProducts, skinTypes, team, treatments as baseTreatments } from "../../data/clinic";
import { APPT_LABEL, APPT_TONE, LIVE, ORDER_FLOW, ORDER_LABEL, addDays, fmtDate, fmtDateTime, fmtDuration, fmtTime, hoursOn, isoDate, money, openDates, parseIso, phoneBookings, qualified, slotsFor, startsAt, staff, validate, validators, voucherCode } from "../../lib/utils";

const PIN = "1593";
const SESSION = "dermacare:admin";

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink p-5">
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="w-full max-w-sm rounded-[2rem] bg-cream p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl">Clinic desk</h1>
        <p className="mt-1 text-muted">Schedule, clients, shop and gift cards.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-2xl bg-peach/40 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-muted">← Back to the website</Link>
      </form>
    </div>
  );
}

/* ---------- appointment drawer (shared by schedule and list) ---------- */

function ApptModal({ a, onClose }) {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const [moving, setMoving] = useState(false);
  const [pick, setPick] = useState(null);
  if (!a) return null;
  const t = catalog.treatments.find((x) => x.id === a.treatmentId);
  const set = (status, msg) => { dispatch({ type: "appt/status", id: a.id, status }); toast(msg || `${a.id}: ${APPT_LABEL[status]}`); };
  const visits = state.appointments.filter((x) => x.client.email === a.client.email && x.status === "completed").length;
  return (
    <Modal open onClose={onClose} label={`Appointment ${a.id}`} wide={moving}>
      <div className="p-6 sm:p-8">
        <div className="flex items-start gap-4 pr-10">
          <img src={t?.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
          <div><p className="text-sm text-muted">{a.id}</p><h2 className="font-display text-3xl leading-tight">{a.name}</h2><Badge tone={APPT_TONE[a.status]}>{APPT_LABEL[a.status]}</Badge></div>
        </div>
        {moving ? (
          <div className="mt-6">
            {t && <SlotPicker treatment={t} minutes={a.minutes} who={a.practitioner} appointments={state.appointments} ignoreId={a.id} value={pick} onPick={setPick} initialDate={a.date} />}
            <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setMoving(false)}>Back</Button><Button disabled={!pick} onClick={() => { dispatch({ type: "appt/reschedule", id: a.id, date: pick.date, start: pick.start, practitioner: a.practitioner }); toast("Appointment moved"); setMoving(false); onClose(); }}>Move</Button></div>
          </div>
        ) : (
          <>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-muted">When</dt><dd className="font-semibold">{fmtDate(a.date, { weekday: "long", day: "numeric", month: "long" })}, {fmtTime(a.start)}–{fmtTime(a.start + a.minutes)}</dd></div>
              <div><dt className="text-muted">Specialist</dt><dd className="font-semibold">{staff(a.practitioner)?.name}</dd></div>
              <div><dt className="text-muted">Client</dt><dd className="font-semibold">{a.client.name} {a.client.first && <Badge tone="peach">First visit</Badge>}</dd><dd>{a.client.phone} · {a.client.email}</dd><dd className="text-muted">{visits} completed visit{visits === 1 ? "" : "s"}</dd></div>
              <div><dt className="text-muted">To charge</dt><dd className="font-semibold">{money(a.price + (a.lateFee || 0))}</dd><dd className="text-muted">{a.courseSession > 1 ? "Prepaid course session" : a.courseSession === 1 ? "Course payment" : "Pay on the day"}{a.lateFee ? ` · incl. ${money(a.lateFee)} late fee` : ""}{a.creditFrom ? " · consultation credit applied" : ""}</dd></div>
              {a.addons?.length > 0 && <div><dt className="text-muted">Add-ons</dt><dd>{a.addons.join(", ")}</dd></div>}
              {a.client.notes && <div className="sm:col-span-2"><dt className="text-muted">Client notes</dt><dd className="rounded-xl bg-peach/25 p-3">{a.client.notes}</dd></div>}
              {a.quiz && <div className="sm:col-span-2"><dt className="flex items-center gap-1 text-muted"><Sparkles size={13} /> Skin quiz</dt><dd>{skinTypes[a.quiz.skin]?.label}{a.quiz.sensitive ? ", sensitive" : ""} · {a.quiz.concerns.join(", ") || "no concerns listed"}</dd></div>}
            </dl>
            {LIVE(a) && a.status !== "completed" && a.status !== "no-show" && (
              <div className="mt-6 flex flex-wrap gap-2 border-t border-mist pt-5">
                {a.status === "booked" && <Button size="sm" onClick={() => set("checked-in", `${a.client.name} checked in`)}><UserCheck size={15} /> Check in</Button>}
                <Button size="sm" variant={a.status === "checked-in" ? "primary" : "outline"} onClick={() => { set("completed"); onClose(); }}><Check size={15} /> Complete</Button>
                <Button size="sm" variant="outline" onClick={() => setMoving(true)}><CalendarClock size={15} /> Move</Button>
                <Button size="sm" variant="ghost" onClick={() => { set("no-show"); onClose(); }}><Ban size={15} /> No-show</Button>
                <Button size="sm" variant="ghost" onClick={() => { if (window.confirm("Cancel this appointment?")) { set("cancelled"); onClose(); } }}><XCircle size={15} /> Cancel</Button>
              </div>
            )}
            <Link to={`/appointment/${a.id}`} target="_blank" className="mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">Client view <ExternalLink size={13} /></Link>
          </>
        )}
      </div>
    </Modal>
  );
}

/* ---------- walk-in / phone booking ---------- */

function NewBooking({ open, onClose, date }) {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const [tid, setTid] = useState("hydrafacial");
  const [who, setWho] = useState("any");
  const [pick, setPick] = useState(null);
  const [f, setF] = useState({ name: "", phone: "", email: "" });
  const [errors, setErrors] = useState({});
  const t = catalog.treatments.find((x) => x.id === tid);
  const save = () => {
    const errs = validate(f, { name: validators.name, phone: validators.phone });
    if (!pick) errs.pick = "Pick a time.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const id = newRef("DC-");
    dispatch({ type: "appt/book", appt: { id, treatmentId: t.id, name: t.name, addons: [], minutes: t.duration, price: t.price, practitioner: who === "any" ? pick.free[0] : who, date: pick.date, start: pick.start, client: { name: f.name.trim(), phone: f.phone.trim(), email: (f.email || `${f.phone.replace(/\D/g, "")}@phone.booking`).trim().toLowerCase(), first: false, notes: "Booked at the desk" }, status: "booked", createdAt: Date.now(), history: [{ status: "booked", at: Date.now() }], source: "desk" } });
    toast(`Booked ${f.name} for ${fmtDate(pick.date)} ${fmtTime(pick.start)}`);
    setPick(null);
    setF({ name: "", phone: "", email: "" });
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} label="New booking" wide>
      <div className="p-6 sm:p-8">
        <h2 className="font-display text-3xl">New booking</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field as="select" label="Treatment" value={tid} onChange={(e) => { setTid(e.target.value); setWho("any"); setPick(null); }}>{catalog.treatments.map((x) => <option key={x.id} value={x.id}>{x.name} · {fmtDuration(x.duration)}</option>)}</Field>
          <Field as="select" label="Specialist" value={who} onChange={(e) => { setWho(e.target.value); setPick(null); }}><option value="any">Any available</option>{qualified(t).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Field>
        </div>
        <div className="mt-5"><SlotPicker key={tid + who} treatment={t} minutes={t.duration} who={who} appointments={state.appointments} value={pick} onPick={setPick} initialDate={date} /></div>
        {errors.pick && <p className="mt-2 text-sm text-clay">{errors.pick}</p>}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="Client name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
          <Field label="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={errors.phone} />
          <Field label="Email (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        <div className="mt-6 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Book</Button></div>
      </div>
    </Modal>
  );
}

/* ---------- day schedule ---------- */

const ROW = 26; // px per 15 minutes

function Day() {
  const { state } = useStore();
  const today = isoDate(new Date());
  const days = useMemo(() => [isoDate(addDays(new Date(), -1)), ...openDates(7)].filter((d, i, a) => a.indexOf(d) === i), []);
  // After closing time, open on the next working day.
  const [day, setDay] = useState(() => {
    const h = hoursOn(today);
    return h && new Date().getHours() < h[1] ? today : days.find((d) => d > today) || today;
  });
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const hrs = hoursOn(day) || [9, 19];
  const weekday = parseIso(day).getDay();
  const people = team.filter((p) => p.days.includes(weekday));
  const appts = state.appointments.filter((a) => a.date === day && LIVE(a));
  const revenue = appts.filter((a) => a.status !== "no-show").reduce((s, a) => s + a.price + (a.lateFee || 0), 0);
  const total = (hrs[1] - hrs[0]) * 4;
  const now = new Date();
  const nowTop = day === today ? ((now.getHours() * 60 + now.getMinutes() - hrs[0] * 60) / 15) * ROW : -1;
  const current = open && state.appointments.find((a) => a.id === open);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {days.map((d) => <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)} className={`rounded-full px-4 py-2 text-sm ${day === d ? "bg-ink text-cream" : "bg-white shadow-card"}`}>{d === today ? "Today" : fmtDate(d)}</button>)}
        <Button size="sm" className="ml-auto" onClick={() => setAdding(true)}><Plus size={15} /> New booking</Button>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Online bookings", appts.length], ["Checked in / done", appts.filter((a) => ["checked-in", "completed"].includes(a.status)).length], ["First visits", appts.filter((a) => a.client.first).length], ["Expected revenue", money(revenue)]].map(([l, v]) => <div key={l} className="rounded-[1.25rem] bg-white p-4 shadow-card"><p className="text-sm text-muted">{l}</p><p className="font-display text-3xl">{v}</p></div>)}
      </div>
      {!hoursOn(day) ? <Empty icon={CalendarDays} title="Clinic closed" /> : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
          <div className="grid min-w-[720px]" style={{ gridTemplateColumns: `64px repeat(${people.length}, minmax(160px, 1fr))` }}>
            <div className="sticky left-0 z-10 border-b border-mist bg-white" />
            {people.map((p) => <div key={p.id} className="flex items-center gap-2 border-b border-l border-mist p-3"><Avatar person={p} size="sm" /><span className="text-sm font-semibold leading-tight">{p.name}</span></div>)}
            <div className="relative sticky left-0 z-10 bg-white" style={{ height: total * ROW }}>
              {Array.from({ length: hrs[1] - hrs[0] }).map((_, i) => <span key={i} className="absolute right-2 -translate-y-1/2 text-xs text-muted" style={{ top: i * 4 * ROW }}>{i ? `${hrs[0] + i}:00` : ""}</span>)}
            </div>
            {people.map((p) => (
              <div key={p.id} className="relative border-l border-mist" style={{ height: total * ROW, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${ROW * 4 - 1}px, #E7DCD0 ${ROW * 4 - 1}px ${ROW * 4}px)` }}>
                {phoneBookings(p.id, day).map(([s, e]) => <div key={s} className="absolute inset-x-1 rounded-lg bg-[repeating-linear-gradient(45deg,#F4ECE3_0_6px,#EFE5DA_6px_12px)] px-2 py-1 text-[11px] text-muted" style={{ top: ((s - hrs[0] * 60) / 15) * ROW + 1, height: ((e - s) / 15) * ROW - 2 }}>Phone booking</div>)}
                {appts.filter((a) => a.practitioner === p.id).map((a) => (
                  <button key={a.id} type="button" onClick={() => setOpen(a.id)} className={`absolute inset-x-1 overflow-hidden rounded-lg px-2 py-1 text-left text-xs shadow-card transition hover:z-10 hover:shadow-lift ${a.status === "completed" ? "bg-sage/25" : a.status === "checked-in" ? "bg-peach" : a.status === "no-show" ? "bg-mist line-through" : "bg-ink text-cream"}`} style={{ top: ((a.start - hrs[0] * 60) / 15) * ROW + 1, height: (a.minutes / 15) * ROW - 2 }}>
                    <b className="block truncate">{fmtTime(a.start)} {a.client.name}</b>
                    <span className="block truncate opacity-75">{a.name}{a.client.first ? " · NEW" : ""}</span>
                  </button>
                ))}
                {nowTop >= 0 && nowTop <= total * ROW && <div className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-clay" style={{ top: nowTop }} />}
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-muted">Striped blocks are phone and walk-in bookings from the old system. Click an appointment to check in, complete or move it.</p>
      <ApptModal a={current} onClose={() => setOpen(null)} />
      <NewBooking open={adding} onClose={() => setAdding(false)} date={day} />
    </div>
  );
}

/* ---------- week overview ---------- */

function Week() {
  const { state, catalog } = useStore();
  const days = useMemo(() => openDates(6), []);
  const hydra = catalog.treatments.find((t) => t.id === "hydrafacial");
  return (
    <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
      <table className="w-full min-w-[720px] text-sm">
        <thead><tr className="border-b border-mist text-left"><th className="p-4">Specialist</th>{days.map((d) => <th key={d} className="p-4">{fmtDate(d)}</th>)}</tr></thead>
        <tbody>
          {team.map((p) => (
            <tr key={p.id} className="border-b border-mist last:border-0">
              <td className="p-4"><span className="flex items-center gap-2"><Avatar person={p} size="sm" /> {p.name}</span></td>
              {days.map((d) => {
                if (!p.days.includes(parseIso(d).getDay())) return <td key={d} className="p-4 text-muted">Off</td>;
                const hrs = hoursOn(d);
                const mins = (hrs[1] - hrs[0]) * 60;
                const booked = state.appointments.filter((a) => a.practitioner === p.id && a.date === d && LIVE(a));
                const used = booked.reduce((s, a) => s + a.minutes, 0) + phoneBookings(p.id, d).reduce((s, [a, b]) => s + b - a, 0);
                const pct = Math.min(100, Math.round((used / mins) * 100));
                return (
                  <td key={d} className="p-4">
                    <p className="font-semibold">{booked.length} online</p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-mist"><div className={`h-full rounded-full ${pct > 80 ? "bg-clay" : "bg-sage"}`} style={{ width: `${pct}%` }} /></div>
                    <p className="mt-1 text-xs text-muted">{pct}% booked</p>
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="bg-sand/60"><td className="p-4 font-semibold">Free HydraFacial slots</td>{days.map((d) => <td key={d} className="p-4">{slotsFor({ treatment: hydra, minutes: hydra.duration, dateIso: d, appointments: state.appointments }).filter((s) => s.available).length}</td>)}</tr>
        </tbody>
      </table>
    </div>
  );
}

/* ---------- appointment list ---------- */

function Appointments() {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(null);
  const list = [...state.appointments]
    .filter((a) => (status === "all" || a.status === status) && `${a.id} ${a.client.name} ${a.client.email} ${a.name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => startsAt(b) - startsAt(a));
  const current = open && state.appointments.find((a) => a.id === open);
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white px-4 shadow-card sm:max-w-sm"><Search size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or ref" aria-label="Search appointments" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="h-11 rounded-full bg-white px-4 text-sm shadow-card"><option value="all">All statuses</option>{Object.entries(APPT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      {list.length === 0 ? <Empty icon={ClipboardList} title="No appointments" text="Load sample data in Settings to try the dashboard." /> : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-mist text-left text-muted"><th className="p-4">When</th><th className="p-4">Client</th><th className="p-4">Treatment</th><th className="p-4">Specialist</th><th className="p-4">Price</th><th className="p-4">Status</th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} onClick={() => setOpen(a.id)} className="cursor-pointer border-b border-mist last:border-0 hover:bg-sand/50">
                  <td className="p-4">{fmtDate(a.date)} {fmtTime(a.start)}</td>
                  <td className="p-4"><b>{a.client.name}</b><span className="block text-xs text-muted">{a.client.email}</span></td>
                  <td className="p-4">{a.name}{a.courseSession ? ` (${a.courseSession})` : ""}</td>
                  <td className="p-4">{staff(a.practitioner)?.name.split(" ").slice(-1)}</td>
                  <td className="p-4">{money(a.price)}</td>
                  <td className="p-4"><Badge tone={APPT_TONE[a.status]}>{APPT_LABEL[a.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ApptModal a={current} onClose={() => setOpen(null)} />
    </div>
  );
}

/* ---------- clients ---------- */

function Clients() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const clients = useMemo(() => {
    const map = {};
    const touch = (email, name, phone) => (map[email] ||= { email, name, phone, appts: [], orders: [] });
    state.appointments.forEach((a) => touch(a.client.email, a.client.name, a.client.phone).appts.push(a));
    state.orders.forEach((o) => touch(o.customer.email, o.customer.name, o.customer.phone).orders.push(o));
    return Object.values(map).map((c) => {
      const done = c.appts.filter((a) => a.status === "completed");
      const next = c.appts.filter((a) => LIVE(a) && a.status === "booked" && startsAt(a) > new Date()).sort((a, b) => startsAt(a) - startsAt(b))[0];
      const spend = done.reduce((s, a) => s + a.price, 0) + c.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totals.total, 0);
      const last = done.sort((a, b) => startsAt(b) - startsAt(a))[0];
      return { ...c, visits: done.length, next, spend, last, noShows: c.appts.filter((a) => a.status === "no-show").length };
    }).sort((a, b) => b.spend - a.spend);
  }, [state.appointments, state.orders]);
  const list = clients.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));
  const c = sel && clients.find((x) => x.email === sel);
  const [note, setNote] = useState("");
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div>
        <label className="mb-5 flex h-11 items-center gap-2 rounded-full bg-white px-4 shadow-card sm:max-w-sm"><Search size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" aria-label="Search clients" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        {list.length === 0 ? <Empty icon={Users} title="No clients yet" /> : (
          <ul className="space-y-2">
            {list.map((x) => (
              <li key={x.email}>
                <button type="button" onClick={() => { setSel(x.email); setNote(state.notes[x.email] || ""); }} className={`flex w-full flex-wrap items-center gap-4 rounded-2xl p-4 text-left transition ${sel === x.email ? "bg-ink text-cream" : "bg-white shadow-card hover:bg-sand"}`}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-peach font-semibold text-ink">{x.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                  <span className="min-w-0 flex-1"><b className="block">{x.name}</b><span className="text-sm opacity-70">{x.visits} visits · {x.orders.length} orders{x.noShows ? ` · ${x.noShows} no-show` : ""}</span></span>
                  <span className="text-right text-sm"><b className="block">{money(x.spend)}</b><span className="opacity-70">{x.next ? `next ${fmtDate(x.next.date)}` : "no upcoming"}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <aside className="h-fit rounded-[1.5rem] bg-white p-6 shadow-card lg:sticky lg:top-6">
        {!c ? <p className="text-muted">Select a client to see their history.</p> : (
          <>
            <h3 className="font-display text-3xl">{c.name}</h3>
            <p className="text-sm text-muted">{c.phone} · {c.email}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">{[["Visits", c.visits], ["Spend", money(c.spend)], ["Orders", c.orders.length]].map(([l, v]) => <div key={l} className="rounded-xl bg-sand p-2"><p className="font-semibold">{v}</p><p className="text-xs text-muted">{l}</p></div>)}</div>
            <h4 className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">Treatment history</h4>
            <ul className="mt-2 space-y-1.5 text-sm">{[...c.appts].sort((a, b) => startsAt(b) - startsAt(a)).map((a) => <li key={a.id} className="flex justify-between gap-2"><span>{fmtDate(a.date)} · {a.name}</span><Badge tone={APPT_TONE[a.status]}>{APPT_LABEL[a.status]}</Badge></li>)}</ul>
            <Field className="mt-5" as="textarea" label="Clinic notes (private)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Skin type, reactions, settings used…" />
            <Button size="sm" className="mt-3" onClick={() => { dispatch({ type: "note", email: c.email, text: note }); toast("Notes saved"); }}>Save notes</Button>
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------- shop orders ---------- */

function Orders() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  if (!state.orders.length) return <Empty icon={Package} title="No shop orders" />;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {state.orders.map((o) => {
        const flow = ORDER_FLOW[o.delivery.method];
        const next = flow[flow.indexOf(o.status) + 1];
        return (
          <article key={o.id} className="rounded-[1.5rem] bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-2"><Link to={`/order/${o.id}`} target="_blank" className="font-semibold hover:text-clay">{o.id}</Link><Badge tone={o.status === "cancelled" ? "red" : ["delivered", "collected"].includes(o.status) ? "green" : "gold"}>{ORDER_LABEL[o.status]}</Badge></div>
            <p className="mt-1 text-sm text-muted">{fmtDateTime(o.placedAt)} · {o.customer.name} · {o.delivery.method === "pickup" ? "Collect at clinic" : `${o.delivery.address}, ${o.delivery.city}`}</p>
            <ul className="mt-3 space-y-0.5 text-sm">{o.lines.map((l) => <li key={l.id}>{l.qty} × {l.name}</li>)}</ul>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-mist pt-4">
              <span className="mr-auto font-display text-2xl">{money(o.totals.total)}</span>
              {next && o.status !== "cancelled" && <Button size="sm" onClick={() => { dispatch({ type: "order/status", id: o.id, status: next }); toast(`${o.id}: ${ORDER_LABEL[next]}`); }}>Mark {ORDER_LABEL[next].toLowerCase()}</Button>}
              {o.status === "received" && <Button size="sm" variant="ghost" onClick={() => window.confirm("Cancel and refund this order?") && dispatch({ type: "order/status", id: o.id, status: "cancelled" })}>Cancel</Button>}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ---------- gift cards ---------- */

function Vouchers() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [amt, setAmt] = useState({});
  const sold = state.vouchers.reduce((s, v) => s + v.amount, 0);
  const outstanding = state.vouchers.reduce((s, v) => s + v.balance, 0);
  return (
    <div>
      <div className="mb-6 grid grid-cols-3 gap-3">{[["Gift cards sold", state.vouchers.length], ["Value sold", money(sold)], ["Outstanding balance", money(outstanding)]].map(([l, v]) => <div key={l} className="rounded-[1.25rem] bg-white p-4 shadow-card"><p className="text-sm text-muted">{l}</p><p className="font-display text-3xl">{v}</p></div>)}</div>
      {state.vouchers.length === 0 ? <Empty icon={Gift} title="No gift cards yet" /> : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-mist text-left text-muted"><th className="p-4">Code</th><th className="p-4">For / from</th><th className="p-4">Balance</th><th className="p-4">Redeem in clinic</th></tr></thead>
            <tbody>
              {state.vouchers.map((v) => (
                <tr key={v.code} className="border-b border-mist last:border-0">
                  <td className="p-4 font-mono">{v.code}<span className="block font-sans text-xs text-muted">{fmtDate(v.createdAt)}</span></td>
                  <td className="p-4">{v.to}<span className="block text-xs text-muted">from {v.from}</span></td>
                  <td className="p-4"><b>{money(v.balance)}</b> <span className="text-muted">/ {money(v.amount)}</span></td>
                  <td className="p-4">
                    {v.balance > 0 ? (
                      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = Math.min(Number(amt[v.code]) || 0, v.balance); if (n <= 0) return; dispatch({ type: "voucher/redeem", code: v.code, amount: n, ref: "clinic" }); setAmt({ ...amt, [v.code]: "" }); toast(`Redeemed ${money(n)} from ${v.code}`); }}>
                        <input type="number" min="1" step="0.01" max={v.balance} value={amt[v.code] || ""} onChange={(e) => setAmt({ ...amt, [v.code]: e.target.value })} aria-label={`Amount to redeem from ${v.code}`} placeholder="€" className="h-9 w-24 rounded-full border border-ink/15 px-3" />
                        <Button size="sm" type="submit">Redeem</Button>
                      </form>
                    ) : <span className="text-muted">Used up</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- catalogue ---------- */

function Catalogue() {
  const { dispatch, catalog } = useStore();
  const toast = useToast();
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
        <h3 className="font-display text-2xl">Treatments</h3>
        <ul className="mt-3 divide-y divide-mist">
          {catalog.treatments.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-3 py-3">
              <img src={t.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
              <span className="min-w-0 flex-1 text-sm"><b className="block">{t.name}</b><span className="text-muted">{fmtDuration(t.duration)}</span></span>
              <label className="flex items-center gap-1 text-sm">€<input type="number" min="0" value={t.price} onChange={(e) => dispatch({ type: "edit/treatment", id: t.id, patch: { price: Math.max(0, Number(e.target.value)) } })} aria-label={`${t.name} price`} className="h-9 w-20 rounded-full border border-ink/15 px-3" /></label>
              <button type="button" onClick={() => { dispatch({ type: "edit/treatment", id: t.id, patch: { disabled: !t.disabled } }); toast(t.disabled ? `${t.name} bookable again` : `${t.name} paused online`); }} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${t.disabled ? "bg-clay/10 text-clay" : "bg-sage/15 text-sage"}`}>{t.disabled ? "Paused" : "Online"}</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
        <h3 className="font-display text-2xl">Products</h3>
        <ul className="mt-3 divide-y divide-mist">
          {catalog.products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
              <span className="min-w-0 flex-1 text-sm"><b className="block">{p.name}</b><span className="text-muted">{p.type}</span></span>
              <label className="flex items-center gap-1 text-sm">€<input type="number" min="0" step="0.5" value={p.price} onChange={(e) => dispatch({ type: "edit/product", id: p.id, patch: { price: Math.max(0, Number(e.target.value)) } })} aria-label={`${p.name} price`} className="h-9 w-20 rounded-full border border-ink/15 px-3" /></label>
              <button type="button" onClick={() => { dispatch({ type: "edit/product", id: p.id, patch: { outOfStock: !p.outOfStock } }); toast(p.outOfStock ? `${p.name} back in stock` : `${p.name} marked out of stock`); }} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${p.outOfStock ? "bg-clay/10 text-clay" : "bg-sage/15 text-sage"}`}>{p.outOfStock ? "Out of stock" : "In stock"}</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------- inbox ---------- */

function Inbox() {
  const { state, dispatch } = useStore();
  if (!state.messages.length) return <Empty icon={Mail} title="Inbox zero" />;
  return (
    <ul className="space-y-3">
      {state.messages.map((m) => (
        <li key={m.id} className={`rounded-[1.5rem] bg-white p-5 shadow-card ${m.done ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><p><b>{m.name}</b> <a href={`mailto:${m.email}`} className="text-sm text-muted hover:text-clay">{m.email}</a></p><span className="text-sm text-muted">{fmtDateTime(m.at)}</span></div>
          <Badge tone="peach">{m.topic}</Badge>
          <p className="mt-2">{m.message}</p>
          <button type="button" onClick={() => dispatch({ type: "message/done", id: m.id })} className="mt-3 text-sm font-semibold text-clay">{m.done ? "Mark as open" : "Mark as handled"}</button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- settings + sample data ---------- */

const sampleClients = [
  ["Arta Krasniqi", "arta.k@example.com", "+383 44 111 222"], ["Blerta Hoxha", "blerta@example.com", "+383 49 333 444"], ["Elira Shala", "elira.s@example.com", "+383 45 555 666"],
  ["Dafina Rexhepi", "dafina@example.com", "+383 44 777 888"], ["Genta Berisha", "genta.b@example.com", "+383 49 222 999"], ["Lirije Kastrati", "lirije@example.com", "+383 44 646 464"],
  ["Mimoza Thaçi", "mimoza.t@example.com", "+383 45 121 212"], ["Rina Gashi", "rina.g@example.com", "+383 49 878 787"], ["Vjosa Ahmeti", "vjosa@example.com", "+383 44 303 030"],
];

function buildSample(existing) {
  const appts = [...existing];
  const out = [];
  const now = Date.now();
  const plan = [
    [-6, "hydrafacial", "completed"], [-5, "chemical-peel", "completed"], [-4, "acne-clearing", "completed"], [-3, "laser-rejuvenation", "completed"], [-2, "skin-consultation", "no-show"],
    [-1, "microneedling", "completed"], [-1, "signature-facial", "completed"],
    [0, "hydrafacial", "booked"], [0, "skin-consultation", "booked"], [0, "acne-clearing", "booked"], [0, "chemical-peel", "booked"], [0, "hydrating-mask", "booked"],
    [1, "ipl-pigmentation", "booked"], [1, "hydrafacial", "booked"], [2, "microneedling", "booked"], [3, "signature-facial", "booked"], [4, "laser-rejuvenation", "booked"],
  ];
  const courseId = newRef("CRS-");
  plan.forEach(([offset, tid, status], i) => {
    const t = baseTreatments.find((x) => x.id === tid);
    // walk forward from the offset to the first open day with a free slot
    for (let k = 0; k < 7; k++) {
      const d = isoDate(addDays(new Date(), offset + k));
      if (!hoursOn(d)) continue;
      const past = offset + k < 0;
      const clock = past ? new Date(0) : new Date();
      const slots = slotsFor({ treatment: t, minutes: t.duration, dateIso: d, appointments: appts, now: clock }).filter((s) => (past ? s.free.length : s.available));
      if (!slots.length) continue;
      const s = slots[(i * 5) % slots.length];
      const [name, email, phone] = sampleClients[i % sampleClients.length];
      const isCourse = tid === "acne-clearing";
      const created = now - (12 - offset) * 86400000;
      const a = {
        id: newRef("DC-"), treatmentId: t.id, name: t.name, addons: i % 4 === 0 && t.category === "facial" ? ["LED light therapy"] : [], minutes: t.duration + (i % 4 === 0 && t.category === "facial" ? 15 : 0),
        price: isCourse ? (offset < 0 ? Math.round(t.price * 3 * 0.9) : 0) : t.price, practitioner: s.free[0], date: d, start: s.start,
        client: { name, email, phone, first: i % 5 === 1, notes: i === 3 ? "Allergic to fragrance." : "" },
        quiz: i % 3 === 0 ? { skin: ["dry", "combination", "oily"][i % 3], sensitive: i % 2 === 0, concerns: ["dullness", "pores"] } : null,
        courseId: isCourse ? courseId : null, courseSession: isCourse ? (offset < 0 ? 1 : 2) : null,
        status, createdAt: created, history: [{ status: "booked", at: created }, ...(status !== "booked" ? [{ status, at: startsAt({ date: d, start: s.start }).getTime() + t.duration * 60000 }] : [])],
      };
      // make the course belong to one client
      if (isCourse) a.client = { name: "Dafina Rexhepi", email: "dafina@example.com", phone: "+383 44 777 888", first: false, notes: "" };
      appts.push(a);
      out.push(a);
      break;
    }
  });
  const course = { id: courseId, treatmentId: "acne-clearing", name: "Acne clearing facial", sessions: 3, price: Math.round(65 * 3 * 0.9), email: "dafina@example.com", createdAt: now - 16 * 86400000 };
  const P = (id) => baseProducts.find((p) => p.id === id);
  const order = (i, items, method, status) => {
    const [name, email, phone] = sampleClients[i];
    const lines = items.map(([id, qty]) => ({ id, name: P(id).name, price: P(id).price, qty, image: P(id).image, size: P(id).size }));
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = method === "pickup" || subtotal >= 40 ? 0 : 3.5;
    const at = now - (i + 1) * 9 * 3600000;
    return { id: newRef("SH-"), lines, totals: { subtotal, discount: 0, shipping, giftCard: 0, total: subtotal + shipping }, delivery: { method, address: method === "ship" ? "Rr. Remzi Ademaj 12" : "", city: "Prizren" }, customer: { name, email, phone }, payment: "Card •••• 4242", status, placedAt: at, history: [{ status: "received", at }] };
  };
  const orders = [order(0, [["naturaglow", 1], ["spf50", 1]], "ship", "received"), order(2, [["c-serum", 1]], "pickup", "packed"), order(4, [["radianceglow", 1], ["enzyme-peel", 1], ["gentle-cleanser", 1]], "ship", "shipped"), order(6, [["sheet-masks", 2]], "pickup", "collected")];
  const vouchers = [
    { code: voucherCode(), amount: 100, balance: 100, design: "peach", to: "Lirije", toEmail: "lirije@example.com", from: "Genta", email: "genta.b@example.com", message: "Happy birthday!", createdAt: now - 5 * 86400000, uses: [] },
    { code: voucherCode(), amount: 150, balance: 65, design: "forest", to: "Rina", toEmail: "rina.g@example.com", from: "Vjosa", email: "vjosa@example.com", message: "", createdAt: now - 30 * 86400000, uses: [{ ref: "clinic", amount: 85, at: now - 10 * 86400000 }] },
  ];
  const messages = [
    { id: newRef("M-"), name: "Elira Shala", email: "elira.s@example.com", topic: "A question about a treatment", message: "Can I do microneedling two weeks before my wedding? Or is that too close?", at: now - 3 * 3600000 },
    { id: newRef("M-"), name: "Arta Krasniqi", email: "arta.k@example.com", topic: "A shop order", message: "Could I add an SPF to my order before it ships? Thank you!", at: now - 20 * 3600000 },
  ];
  return { appts: out, course, orders, vouchers, messages };
}

function Settings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
        <h3 className="flex items-center gap-2 font-display text-2xl"><Database size={20} /> Demo data</h3>
        <p className="mt-2 text-muted">Fill the schedule with a week of appointments (past and upcoming), a treatment course, shop orders, gift cards and messages. Times are only placed where the calendar is free.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => { const s = buildSample(state.appointments); dispatch({ type: "appt/import", appts: s.appts, courses: [s.course] }); dispatch({ type: "order/import", orders: s.orders }); dispatch({ type: "voucher/import", vouchers: s.vouchers }); dispatch({ type: "message/import", messages: s.messages }); toast(`Added ${s.appts.length} appointments and more`); }}>Load sample data</Button>
          <Button variant="outline" onClick={() => { if (window.confirm("Delete all bookings, orders, gift cards and edits on this device?")) { dispatch({ type: "reset" }); toast("Everything reset"); } }}>Reset everything</Button>
        </div>
      </div>
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
        <h3 className="font-display text-2xl">Clinic rules</h3>
        <ul className="mt-3 space-y-1.5 text-sm text-muted">
          {clinic.hoursLabel.map(([d, h]) => <li key={d}>{d}: {h}</li>)}
          <li>Online bookings need 60 minutes' notice, on a 30-minute grid.</li>
          <li>Free changes until {clinic.lateCancelHours}h before, then a €{clinic.lateCancelFee} fee.</li>
          <li>{state.subscribers.length} newsletter subscriber{state.subscribers.length === 1 ? "" : "s"}.</li>
        </ul>
      </div>
    </div>
  );
}

/* ---------- shell ---------- */

const nav = [
  { to: "", label: "Day schedule", icon: CalendarDays, el: Day },
  { to: "week", label: "Week", icon: CalendarRange, el: Week },
  { to: "appointments", label: "Appointments", icon: ClipboardList, el: Appointments },
  { to: "clients", label: "Clients", icon: Users, el: Clients },
  { to: "orders", label: "Shop orders", icon: Package, el: Orders },
  { to: "gift-cards", label: "Gift cards", icon: Gift, el: Vouchers },
  { to: "catalogue", label: "Prices & stock", icon: Tags, el: Catalogue },
  { to: "inbox", label: "Inbox", icon: Mail, el: Inbox },
  { to: "settings", label: "Settings", icon: Database, el: Settings },
];

export default function Admin() {
  const { state } = useStore();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const [menu, setMenu] = useState(false);
  if (!authed) return <Login onIn={() => setAuthed(true)} />;
  const badge = { inbox: state.messages.filter((m) => !m.done).length, orders: state.orders.filter((o) => o.status === "received").length };
  return (
    <div className="min-h-screen bg-sand lg:grid lg:grid-cols-[250px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-[250px] flex-col bg-ink p-5 text-cream lg:static lg:flex ${menu ? "flex" : "hidden"}`}>
        <Logo light />
        <nav className="mt-8 flex-1 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin${n.to ? `/${n.to}` : ""}`} end onClick={() => setMenu(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? "bg-cream text-ink" : "text-cream/75 hover:bg-cream/10"}`}>
              <n.icon size={17} /> {n.label}
              {badge[n.to] > 0 && <span className="ml-auto rounded-full bg-peach px-2 text-xs text-ink">{badge[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-cream/70 hover:text-cream"><ExternalLink size={15} /> View website</Link>
        <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setAuthed(false); }} className="flex items-center gap-2 px-3 py-2 text-left text-sm text-cream/70 hover:text-cream"><LogOut size={15} /> Sign out</button>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMenu(false)} />}
      <div className="min-w-0 p-5 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">{menu ? <X /> : <Menu />}</button>
          <h1 className="font-display text-3xl sm:text-4xl">
            <Routes>{nav.map((n) => <Route key={n.to} path={n.to || "/"} element={n.label} />)}<Route path="*" element="Clinic desk" /></Routes>
          </h1>
        </div>
        <Routes>
          {nav.map((n) => <Route key={n.to} path={n.to || "/"} element={<n.el />} />)}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
