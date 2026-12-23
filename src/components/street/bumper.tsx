"use client";

import { PROJECTS, projectBySlug } from "@/content/projects";
import { STOPS, type StopId } from "@/street/layout";
import { HourControl } from "./hour-control";
import css from "./bumper.module.css";

const OTHERS: Partial<Record<StopId, [label: string, color: string]>> = {
  start: ["Start", "#d22c22"],
  posters: ["Forty posters", "#c2246f"],
  chai: ["Tea and contact", "#0d5b45"],
};

const plate = (id: StopId): [string, string] => {
  const shop = projectBySlug(id);
  return shop ? [shop.name, shop.sign] : OTHERS[id]!;
};

/** Truck-art bumper along the bottom edge: a map of the street and the clock. */
export function Bumper({ active, goTo }: { active: number; goTo: (index: number) => void }) {
  return (
    <div className={css.bumper}>
      <i className={css.fringe} />
      <nav className={css.map} aria-label={`Map of the street, ${PROJECTS.length} shops`}>
        <Rickshaw />
        {STOPS.map((s, i) => {
          const [label, color] = plate(s.id);
          return (
            <button key={s.id} type="button" onClick={() => goTo(i)} aria-current={i === active ? "true" : undefined} style={{ "--c": color } as React.CSSProperties}>
              <i data-roof={i % 4} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
      <HourControl />
    </div>
  );
}

/** Marks where you are on the map. */
function Rickshaw() {
  return (
    <svg className={css.here} viewBox="0 0 34 24" width="34" height="24" aria-hidden>
      <path d="M1 6q0-5 6-5h15q4 0 6 5z" fill="#f4c21b" />
      <path d="M2 6h2v7H2zM15 6h2v7h-2zM25 6l4 8h-2l-4-8z" fill="#f7f1df" />
      <path d="M2 12h14v5h5l2-4h6q4 2 4 7H2z" fill="#1fa37d" />
      <circle cx="9" cy="20" r="3.6" fill="#1a1c20" stroke="#f7f1df" strokeWidth="1.4" />
      <circle cx="27" cy="20" r="3.6" fill="#1a1c20" stroke="#f7f1df" strokeWidth="1.4" />
    </svg>
  );
}
