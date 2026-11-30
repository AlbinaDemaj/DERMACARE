import { useMemo, useState } from "react";
import { fmtDate, fmtTime, isoDate, openDates, slotsFor } from "../lib/utils";

/** Date strip + time grid. Calls onPick({ date, start, free }) when a time is chosen. */
export default function SlotPicker({ treatment, minutes, who = "any", appointments, ignoreId, value, onPick, initialDate }) {
  const dates = useMemo(() => openDates(28), []);
  const all = useMemo(() => Object.fromEntries(dates.map((d) => [d, slotsFor({ treatment, minutes, who, dateIso: d, appointments, ignoreId })])), [dates, treatment, minutes, who, appointments, ignoreId]);
  const hasFree = (d) => (all[d] || []).some((s) => s.available);
  const [date, setDate] = useState(() => {
    const want = initialDate && dates.includes(initialDate) ? initialDate : dates[0];
    return hasFree(want) ? want : dates.find((d) => d >= want && hasFree(d)) || want;
  });
  const slots = (all[date] || []).filter((s) => s.available);
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar" role="listbox" aria-label="Date">
        {dates.map((d) => {
          const n = (all[d] || []).filter((s) => s.available).length;
          return (
            <button key={d} type="button" role="option" aria-selected={date === d} onClick={() => setDate(d)} className={`flex w-16 shrink-0 flex-col items-center rounded-xl py-2 text-sm ${date === d ? "bg-ink text-cream" : "bg-white shadow-card"} ${n ? "" : "opacity-40"}`}>
              <span className="text-[11px] uppercase">{d === isoDate(new Date()) ? "Today" : fmtDate(d, { weekday: "short" })}</span>
              <span className="font-display text-2xl">{fmtDate(d, { day: "numeric" })}</span>
              <span className="text-[10px]">{n ? `${n} free` : "Full"}</span>
            </button>
          );
        })}
      </div>
      {slots.length ? (
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {slots.map((s) => {
            const on = value?.date === date && value?.start === s.start;
            return (
              <button key={s.start} type="button" aria-pressed={on} onClick={() => onPick({ date, start: s.start, free: s.free })} className={`h-10 rounded-lg text-sm font-semibold tabular-nums ${on ? "bg-clay text-white" : "bg-white shadow-card hover:bg-sand"}`}>
                {fmtTime(s.start)}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-sand p-4 text-sm">No free times on this day. Try another date.</p>
      )}
    </div>
  );
}
