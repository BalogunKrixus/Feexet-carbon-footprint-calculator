"use client";

import { useId, useState } from "react";
import css from "./site.module.css";

export interface SumProps {
  title: string;
  /** What the person types. */
  amount: { label: string; unit: string; start: number; max: number };
  /** What they choose. `each` is kg of CO2e for one unit of the amount. */
  choice: { label: string; options: { label: string; each: number }[] };
  /** How many times a year the amount happens. */
  times: number;
  /** Ask how many people share it. */
  shared?: boolean;
  note?: string;
}
const show = (kg: number) => (kg >= 1000 ? `${(kg / 1000).toLocaleString("en-NG", { maximumFractionDigits: 1 })} tonnes` : `${kg.toLocaleString("en-NG", { maximumFractionDigits: kg < 10 ? 1 : 0 })} kg`);

/** One small sum, worked out as people type. Nothing they enter is kept or sent. */
export function Sum({ title, amount, choice, times, shared, note }: SumProps) {
  const [n, setN] = useState(String(amount.start)), [pick, setPick] = useState(0), [people, setPeople] = useState("4"), id = useId();
  const many = Math.min(amount.max, Math.max(0, Number(n) || 0)), home = Math.min(50, Math.max(1, Math.floor(Number(people)) || 1)), year = many * times * choice.options[pick].each;
  return (
    <section className={css.sum} aria-labelledby={`${id}t`}>
      <h2 id={`${id}t`}>{title}</h2>
      <div className={css.fields}>
        <label><span>{amount.label}</span><span className={css.unit}><input type="number" inputMode="decimal" min={0} max={amount.max} step="any" value={n} onChange={(e) => setN(e.target.value)} /><i>{amount.unit}</i></span></label>
        <label><span>{choice.label}</span><select value={pick} onChange={(e) => setPick(Number(e.target.value))}>{choice.options.map((o, i) => <option key={o.label} value={i}>{o.label}</option>)}</select></label>
        {shared && <label><span>People in your home</span><input type="number" inputMode="numeric" min={1} max={50} value={people} onChange={(e) => setPeople(e.target.value)} /></label>}
      </div>
      <p className={css.out} role="status"><b>{show(year)}</b> of CO2e a year{shared && home > 1 && <span>That is {show(year / home)} for each person.</span>}</p>
      {note && <p className={css.fine}>{note}</p>}
    </section>
  );
}
