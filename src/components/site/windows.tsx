"use client";

import Link from "next/link";
import { useState } from "react";
import { FEATURED } from "@/content/featured";
import css from "./windows.module.css";

const LAST = FEATURED.length - 1;

/** The featured apps as a cascade of windows. Clicking a title bar brings that one forward. */
export function Windows() {
  // Front to back.
  const [order, setOrder] = useState(() => FEATURED.map((_, i) => i));

  return (
    <ul className={css.stack} aria-label="Featured projects">
      {FEATURED.map(({ slug, short, project }, i) => {
        const depth = order.indexOf(i);
        const front = depth === 0;
        return (
          <li key={slug} className={css.window} style={{ "--place": LAST - depth, "--paper": project.paper, "--ink": project.ink } as React.CSSProperties}>
            <button type="button" className={css.bar} aria-pressed={front} onClick={() => setOrder([i, ...order.filter((o) => o !== i)])}>
              <b>{project.name}</b> <span>{short}</span>
            </button>
            <Link href={`/work/${slug}/`} tabIndex={front ? undefined : -1} aria-hidden={!front} className={css.view}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.shots[0].close} alt={`${project.name}, open the project page`} width={1200} height={675} fetchPriority={i === 0 ? "high" : "low"} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
