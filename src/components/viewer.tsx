"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/content/projects";
import css from "./viewer.module.css";

interface ViewerProps {
  name: string;
  shots: Shot[];
  picked: number;
  onPick: (index: number) => void;
  onClose: () => void;
}

/** The whole screenshot, as large as the window allows. */
export function Viewer({ name, shots, picked, onPick, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = shots[picked];

  useEffect(() => dialog.current?.showModal(), []);

  const turn = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step) onPick((picked + step + shots.length) % shots.length);
  };

  return (
    <dialog
      ref={dialog}
      className={css.viewer}
      aria-label={`${name} screenshots`}
      onClose={onClose}
      onKeyDown={turn}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className={css.picture}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot.src} alt={`${name}: ${shot.label}`} width={1920} height={1200} />
      </div>
      <div className={css.bar}>
        <div role="group" aria-label="Screenshot" className={css.tabs}>
          {shots.map((s, i) => (
            <button key={s.src} type="button" aria-pressed={i === picked} onClick={() => onPick(i)}>
              {s.label}
            </button>
          ))}
        </div>
        <button type="button" className={css.close} onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
