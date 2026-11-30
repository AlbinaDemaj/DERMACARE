import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sun, Moon, CalendarDays, ShoppingBag, RotateCcw, Lightbulb, Sparkles, Check } from "lucide-react";
import { Badge, Button } from "../components/ui";
import { TreatmentCard } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { concerns, quiz, skinTypes } from "../data/clinic";
import { openBag } from "../lib/bag";
import { money, scoreQuiz } from "../lib/utils";

function Routine({ title, icon: Icon, ids, products }) {
  if (!ids.length) return null;
  return (
    <div className="rounded-[1.75rem] bg-white p-6 shadow-card">
      <h3 className="flex items-center gap-2 font-display text-2xl"><Icon size={20} className="text-clay" /> {title}</h3>
      <ol className="mt-4 space-y-3">
        {ids.map((id, i) => {
          const p = products.find((x) => x.id === id);
          return (
            <li key={id + i} className="flex items-center gap-3">
              <span className="w-5 text-sm text-muted">{i + 1}</span>
              <img src={p.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
              <Link to={`/shop/${p.id}`} className="min-w-0 flex-1 leading-tight hover:text-clay"><span className="block text-xs uppercase tracking-widest text-muted">{p.type}</span>{p.name}</Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Quiz() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const showResult = state.quiz && params.get("retake") !== "1";

  if (showResult) {
    const r = state.quiz;
    const all = [...new Set([...r.routine.am, ...r.routine.pm, ...r.routine.weekly])];
    const lines = all.map((id) => catalog.products.find((p) => p.id === id)).filter((p) => p && !p.outOfStock);
    const recs = r.treatments.map((id) => catalog.treatments.find((t) => t.id === id)).filter(Boolean);
    return (
      <div>
        <section className="bg-peach">
          <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <Badge tone="dark"><Sparkles size={12} /> Your skin profile</Badge>
              <h1 className="mt-5 font-display text-6xl font-light leading-[0.95] sm:text-7xl">{skinTypes[r.skin].label}{r.sensitive ? ", sensitive" : ""} skin</h1>
              <p className="mt-5 max-w-xl text-lg text-ink/75">{skinTypes[r.skin].text}{r.sensitive ? " Because your skin reacts easily, we go gently: fewer actives, patch tests and calming treatments first." : ""}</p>
              {r.concerns.length > 0 && <div className="mt-6 flex flex-wrap gap-2">{r.concerns.map((c) => <span key={c} className="rounded-full bg-white/70 px-4 py-2 text-sm">{concerns.find((x) => x.id === c)?.label}</span>)}</div>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="dark" to="/book?t=skin-consultation"><CalendarDays size={16} /> Book a consultation with these results</Button>
                <Button variant="outline" onClick={() => { setI(0); setAnswers({}); setParams({ retake: "1" }); }}><RotateCcw size={16} /> Retake</Button>
              </div>
            </div>
            <img src="./images/sheet-mask.webp" alt="" className="hidden aspect-square w-full rounded-full object-cover lg:block" />
          </div>
        </section>

        <section className="container-x py-16">
          <h2 className="font-display text-4xl">Treatments that fit</h2>
          <p className="mt-2 text-muted">Ranked for your concerns{r.sensitive ? " and sensitivity" : ""}.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">{recs.map((t) => <TreatmentCard key={t.id} t={t} />)}</div>
        </section>

        <section className="bg-sand py-16">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><h2 className="font-display text-4xl">Your routine</h2><p className="mt-2 text-muted">{r.steps <= 3 ? "Kept short, like you asked." : "Morning, evening and a weekly extra."}</p></div>
              <Button onClick={() => { dispatch({ type: "cart/addMany", ids: lines.map((p) => p.id) }); toast("Routine added to your bag"); openBag(); }}>
                <ShoppingBag size={16} /> Add routine to bag · {money(lines.reduce((s, p) => s + p.price, 0))}
              </Button>
            </div>
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <Routine title="Morning" icon={Sun} ids={r.routine.am} products={catalog.products} />
              <Routine title="Evening" icon={Moon} ids={r.routine.pm} products={catalog.products} />
              <Routine title="Once a week" icon={Sparkles} ids={r.routine.weekly} products={catalog.products} />
            </div>
            <p className="mt-4 text-sm text-muted">Tip: use code <b>FIRSTVISIT</b> for 15% off your first order.</p>
          </div>
        </section>

        {r.tips.length > 0 && (
          <section className="container-x py-16">
            <h2 className="font-display text-4xl">Tips for your skin</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">{r.tips.map((tip) => <li key={tip} className="flex gap-3 rounded-2xl bg-white p-5 shadow-card"><Lightbulb className="shrink-0 text-clay" size={20} /> {tip}</li>)}</ul>
          </section>
        )}
      </div>
    );
  }

  const q = quiz[i];
  const sel = [].concat(answers[q.id] || []);
  const choose = (opt) => {
    if (q.multi) {
      const has = sel.includes(opt);
      if (!has && sel.length >= q.max) return;
      setAnswers({ ...answers, [q.id]: has ? sel.filter((x) => x !== opt) : [...sel, opt] });
    } else {
      const nextAnswers = { ...answers, [q.id]: opt };
      setAnswers(nextAnswers);
      setTimeout(() => (i < quiz.length - 1 ? setI(i + 1) : finish(nextAnswers)), 220);
    }
  };
  const finish = (a = answers) => {
    dispatch({ type: "quiz/save", result: scoreQuiz(a) });
    setParams({}, { replace: true });
    navigate("/skin-quiz", { replace: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="container-x grid min-h-[70vh] gap-10 py-12 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <Badge tone="peach">Skin quiz · 2 minutes</Badge>
        <h1 className="mt-4 font-display text-5xl font-light leading-[1] sm:text-6xl">Let's get to know your skin.</h1>
        <p className="mt-4 text-muted">Your answers stay on this device. You can share them with your therapist when you book.</p>
        <img src="./images/client-c.webp" alt="" className="mt-8 hidden aspect-[4/3] w-full rounded-[2rem] object-cover lg:block" />
      </div>
      <div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>Question {i + 1} of {quiz.length}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuemin={0} aria-valuemax={quiz.length} aria-valuenow={i + 1}><div className="h-full rounded-full bg-clay transition-all" style={{ width: `${((i + 1) / quiz.length) * 100}%` }} /></div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
            <h2 className="mt-8 font-display text-4xl leading-tight">{q.q}</h2>
            {q.multi && <p className="mt-2 text-sm text-muted">Choose up to {q.max}, most important first.</p>}
            <div className={`mt-6 grid gap-3 ${q.options.length > 4 ? "sm:grid-cols-2" : ""}`}>
              {q.options.map((o) => {
                const on = sel.includes(o.id);
                return (
                  <button key={o.id} type="button" aria-pressed={on} onClick={() => choose(o.id)} className={`flex items-center justify-between gap-3 rounded-2xl border-2 bg-white px-5 py-4 text-left text-lg transition ${on ? "border-ink shadow-card" : "border-transparent shadow-card hover:border-ink/25"}`}>
                    {o.label}
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${on ? "bg-ink text-cream" : "border border-ink/20"}`}>{on ? (q.multi ? sel.indexOf(o.id) + 1 : <Check size={14} />) : ""}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex justify-between">
          <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft size={16} /> Back</Button>
          {(q.multi || answers[q.id]) && (
            i < quiz.length - 1
              ? <Button disabled={q.multi && !sel.length} onClick={() => setI(i + 1)}>Next <ArrowRight size={16} /></Button>
              : <Button onClick={() => finish()}>See my results <ArrowRight size={16} /></Button>
          )}
        </div>
      </div>
    </div>
  );
}
