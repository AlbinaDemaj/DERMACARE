import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarHeart, History, Repeat, Package, Gift, Sparkles, ArrowRight, Clock } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { Avatar } from "../components/Common";
import { VoucherArt } from "./GiftCards";
import { useStore } from "../store/store";
import { skinTypes } from "../data/clinic";
import { APPT_LABEL, APPT_TONE, LIVE, ORDER_LABEL, fmtDate, fmtTime, isUpcoming, money, startsAt, staff } from "../lib/utils";

function ApptRow({ a, catalog }) {
  const t = catalog.treatments.find((x) => x.id === a.treatmentId);
  const p = staff(a.practitioner);
  return (
    <li>
      <Link to={`/appointment/${a.id}`} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-white p-4 shadow-card transition hover:shadow-lift sm:flex-nowrap sm:p-5">
        <div className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-sand py-2">
          <span className="text-[11px] uppercase tracking-widest text-muted">{fmtDate(a.date, { month: "short" })}</span>
          <span className="font-display text-3xl leading-none">{fmtDate(a.date, { day: "numeric" })}</span>
        </div>
        <img src={t?.image} alt="" className="hidden h-16 w-16 rounded-xl object-cover sm:block" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl leading-tight">{a.name}{a.courseSession ? <span className="text-base text-muted"> · session {a.courseSession}</span> : ""}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className="flex items-center gap-1"><Clock size={13} /> {fmtDate(a.date, { weekday: "long" })} {fmtTime(a.start)}</span><span className="flex items-center gap-1.5"><Avatar person={p} size="sm" /> {p?.name}</span></p>
        </div>
        <Badge tone={APPT_TONE[a.status]}>{APPT_LABEL[a.status]}</Badge>
        <ArrowRight size={18} className="hidden text-muted sm:block" />
      </Link>
    </li>
  );
}

export default function Account() {
  const { state, catalog } = useStore();
  const [tab, setTab] = useState("upcoming");
  const sorted = [...state.appointments].sort((a, b) => startsAt(a) - startsAt(b));
  const upcoming = sorted.filter((a) => isUpcoming(a));
  const past = sorted.filter((a) => !isUpcoming(a)).reverse();
  const tabs = [
    { id: "upcoming", label: "Upcoming", icon: CalendarHeart, n: upcoming.length },
    { id: "past", label: "Past & cancelled", icon: History, n: past.length },
    { id: "courses", label: "Courses", icon: Repeat, n: state.courses.length },
    { id: "orders", label: "Orders", icon: Package, n: state.orders.length },
    { id: "gifts", label: "Gift cards", icon: Gift, n: state.vouchers.length },
    { id: "skin", label: "Skin profile", icon: Sparkles, n: state.quiz ? 1 : 0 },
  ];
  const spent = state.appointments.filter((a) => a.status === "completed").reduce((s, a) => s + a.price, 0) + state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totals.total, 0);

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-light sm:text-6xl">{state.profile.name ? `Hello, ${state.profile.name.split(" ")[0]}` : "My visits"}</h1>
          <p className="mt-2 text-muted">Appointments, courses, orders and gift cards saved on this device.</p>
        </div>
        <Button to="/book">Book an appointment <ArrowRight size={16} /></Button>
      </div>
      {(state.appointments.length > 0 || state.orders.length > 0) && (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Upcoming", upcoming.length], ["Visits completed", state.appointments.filter((a) => a.status === "completed").length], ["Course sessions left", state.courses.reduce((s, c) => s + c.sessions - state.appointments.filter((a) => a.courseId === c.id && LIVE(a)).length, 0)], ["Spent with us", money(spent)]].map(([l, v]) => <div key={l} className="rounded-2xl bg-white p-4 shadow-card"><p className="text-sm text-muted">{l}</p><p className="font-display text-3xl">{v}</p></div>)}
        </div>
      )}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist">
        {tabs.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? "bg-ink text-cream" : "bg-white shadow-card"}`}><t.icon size={15} /> {t.label} {t.n > 0 && <span className="opacity-60">{t.n}</span>}</button>)}
      </div>

      <div className="mt-8">
        {tab === "upcoming" && (upcoming.length ? <ul className="space-y-3">{upcoming.map((a) => <ApptRow key={a.id} a={a} catalog={catalog} />)}</ul> : <Empty icon={CalendarHeart} title="No upcoming appointments" text="Book online in a minute, with free changes up to 24 hours before." action={<Button to="/book">Book now</Button>} />)}
        {tab === "past" && (past.length ? <ul className="space-y-3">{past.map((a) => <ApptRow key={a.id} a={a} catalog={catalog} />)}</ul> : <Empty icon={History} title="Nothing here yet" />)}

        {tab === "courses" && (state.courses.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {state.courses.map((c) => {
              const appts = state.appointments.filter((a) => a.courseId === c.id && LIVE(a)).sort((a, b) => startsAt(a) - startsAt(b));
              const left = c.sessions - appts.length;
              const done = appts.filter((a) => a.status === "completed").length;
              return (
                <article key={c.id} className="rounded-[1.75rem] bg-white p-6 shadow-card">
                  <div className="flex items-start justify-between gap-3"><div><p className="font-display text-2xl">{c.name}</p><p className="text-sm text-muted">Course of {c.sessions} · {money(c.price)} · {c.id}</p></div><Badge tone={left ? "peach" : "green"}>{left ? `${left} to book` : "All booked"}</Badge></div>
                  <div className="mt-5 flex gap-1.5">{Array.from({ length: c.sessions }).map((_, i) => <span key={i} className={`h-2.5 flex-1 rounded-full ${i < done ? "bg-sage" : i < appts.length ? "bg-peach" : "bg-mist"}`} />)}</div>
                  <p className="mt-2 text-xs text-muted">{done} done · {appts.length - done} booked · {left} left</p>
                  <ul className="mt-4 space-y-1 text-sm">{appts.map((a, i) => <li key={a.id}><Link to={`/appointment/${a.id}`} className="hover:text-clay">Session {i + 1}: {fmtDate(a.date)} {fmtTime(a.start)} · {APPT_LABEL[a.status]}</Link></li>)}</ul>
                  {left > 0 && <Button to={`/book?credit=${c.id}`} size="sm" className="mt-5">Book session {appts.length + 1}</Button>}
                </article>
              );
            })}
          </div>
        ) : <Empty icon={Repeat} title="No treatment courses" text="Courses of 3 or 6 sessions save up to 15%." action={<Button to="/treatments">See treatments</Button>} />)}

        {tab === "orders" && (state.orders.length ? (
          <ul className="space-y-3">
            {state.orders.map((o) => (
              <li key={o.id}>
                <Link to={`/order/${o.id}`} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-white p-4 shadow-card hover:shadow-lift sm:p-5">
                  <div className="flex -space-x-3">{o.lines.slice(0, 3).map((l) => <img key={l.id} src={l.image} alt="" className="h-14 w-14 rounded-xl object-cover ring-4 ring-white" />)}</div>
                  <div className="min-w-0 flex-1"><p className="font-semibold">{o.lines.map((l) => l.name).join(", ")}</p><p className="text-sm text-muted">{o.id} · {fmtDate(o.placedAt)} · {o.delivery.method === "pickup" ? "Collect at clinic" : "Delivery"}</p></div>
                  <span className="font-display text-xl">{money(o.totals.total)}</span>
                  <Badge tone={o.status === "cancelled" ? "red" : ["delivered", "collected"].includes(o.status) ? "green" : "gold"}>{ORDER_LABEL[o.status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        ) : <Empty icon={Package} title="No orders yet" action={<Button to="/shop">Shop skincare</Button>} />)}

        {tab === "gifts" && (state.vouchers.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.vouchers.map((v) => <div key={v.code}><VoucherArt {...v} small /><p className="mt-2 text-sm">Balance <b>{money(v.balance)}</b> of {money(v.amount)} · for {v.to}</p></div>)}
          </div>
        ) : <Empty icon={Gift} title="No gift cards" action={<Button to="/gift-cards">Buy a gift card</Button>} />)}

        {tab === "skin" && (state.quiz ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-peach/40 p-6">
            <div><p className="font-display text-3xl">{skinTypes[state.quiz.skin].label}{state.quiz.sensitive ? ", sensitive" : ""} skin</p><p className="text-muted">From your quiz on {fmtDate(state.quiz.at)}</p></div>
            <Button to="/skin-quiz" variant="dark">See routine & treatments</Button>
          </div>
        ) : <Empty icon={Sparkles} title="No skin profile yet" text="Take the 2-minute quiz for your skin type, treatments and routine." action={<Button to="/skin-quiz">Take the quiz</Button>} />)}
      </div>
    </div>
  );
}
