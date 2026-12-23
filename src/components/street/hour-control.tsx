"use client";

import { useState, useSyncExternalStore } from "react";
import { lahoreHour, sunTimes } from "@/street/clock";
import { useStreet } from "./street-provider";
import css from "./hour-control.module.css";

const everyMinute = (tick: () => void) => {
  const id = setInterval(tick, 10_000);
  return () => clearInterval(id);
};
const thisMinute = () => Math.floor(lahoreHour() * 60) / 60;

function spoken(hour: number) {
  const total = Math.round(hour * 60) % 1440;
  const h = Math.floor(total / 60);
  return `${h % 12 || 12}:${String(total % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Sky colours along the slider, placed at today's real sunrise and sunset. */
function track() {
  const { sunrise, sunset } = sunTimes();
  const at = (h: number) => `${((h / 24) * 100).toFixed(1)}%`;
  return `linear-gradient(90deg, #1b2350 ${at(sunrise - 1)}, #f0a27e ${at(sunrise)}, #6fb4dd ${at(sunrise + 1.6)}, #6fb4dd ${at(sunset - 2)}, #f7c069 ${at(sunset - 0.5)}, #d9644a ${at(sunset + 0.2)}, #1b2350 ${at(sunset + 1.2)})`;
}

/** The street keeps Lahore time. This changes the hour. */
export function HourControl() {
  const { hour, setHour } = useStreet();
  const live = useSyncExternalStore(everyMinute, thisMinute, () => null);
  const [open, setOpen] = useState(false);
  if (live === null) return <div className={css.hours} />;

  const shown = hour ?? live;
  const { sunrise, sunset } = sunTimes();
  const night = shown < sunrise || shown > sunset;
  return (
    <div className={css.hours} data-open={open || undefined}>
      <button type="button" className={css.clock} aria-expanded={open} aria-controls="hour-panel" onClick={() => setOpen(!open)}>
        {spoken(shown)}
        <span className="sr-only"> on the street. Change the time of day</span>
      </button>
      <div className={css.panel} id="hour-panel">
        <div className={css.read}>
          <b>{spoken(shown)}</b>
          {hour === null ? (
            <span>in Lahore, right now</span>
          ) : (
            <button type="button" onClick={() => setHour(null)}>
              Back to now
            </button>
          )}
        </div>
        <input
          type="range"
          min={0}
          max={23.75}
          step={0.25}
          value={Math.min(23.75, shown)}
          onChange={(e) => setHour(Number(e.target.value))}
          aria-label="Time of day on the street"
          aria-valuetext={spoken(shown)}
          data-night={night || undefined}
          style={{ "--track": track() } as React.CSSProperties}
        />
      </div>
    </div>
  );
}
