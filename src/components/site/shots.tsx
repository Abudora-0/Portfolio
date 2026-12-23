"use client";

import { useState } from "react";
import type { Shot } from "@/content/projects";
import { Viewer } from "../viewer";
import css from "./shots.module.css";

/** One large screenshot, with tabs for the others. Pressing it opens the full window. */
export function Shots({ name, shots }: { name: string; shots: Shot[] }) {
  const [picked, setPicked] = useState(0);
  const [large, setLarge] = useState(false);
  const shot = shots[picked];

  return (
    <div className={css.shots}>
      {shots.length > 1 && (
        <div role="group" aria-label="Screenshot" className={css.tabs}>
          {shots.map((s, i) => (
            <button key={s.src} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>
              {s.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className={css.picture} onClick={() => setLarge(true)} aria-label={`See ${name}, ${shot.label}, full size`}>
        <picture>
          <source media="(max-width: 760px)" srcSet={shot.close} width={1200} height={675} />
          <img src={shot.src} alt="" width={1920} height={1200} />
        </picture>
      </button>
      {large && <Viewer name={name} shots={shots} picked={picked} onPick={setPicked} onClose={() => setLarge(false)} />}
    </div>
  );
}
