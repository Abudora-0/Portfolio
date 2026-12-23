"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { DIRECTORY, type Entry } from "@/content/directory";
import css from "./directory.module.css";

const FILTERS = [
  ["all", "Everything"],
  ["windows", "Windows apps"],
  ["web", "Web apps"],
] as const;

type Filter = (typeof FILTERS)[number][0];

// Board, lettering, trim, lettering edge. Enamel paints from the same few tins as the street.
const PAINTS = [
  ["#d22c22", "#fff6dc", "#f4c21b", "#5c0d09"],
  ["#f4c21b", "#1a1c20", "#d22c22", "#fff6dc"],
  ["#14508c", "#ffffff", "#f4c21b", "#0b2230"],
  ["#f7f1df", "#b01c62", "#14508c", "#ffd84a"],
  ["#0d5b45", "#ffe9a8", "#ffffff", "#06281f"],
  ["#c2246f", "#fff6dc", "#ffd84a", "#4a0d2a"],
  ["#1a1c20", "#ffd84a", "#d22c22", "#a81d17"],
  ["#2aaba6", "#0b2230", "#fff6dc", "#fff6dc"],
  ["#f07c2a", "#2a1305", "#fff6dc", "#fff6dc"],
  ["#f7f1df", "#0d5b45", "#d22c22", "#ffd84a"],
  ["#4b2a86", "#ffe9a8", "#ff9bc4", "#221040"],
];

// Uneven widths, so the boards stack like a real wall and not a grid.
const SIZES = [250, 330, 268, 390, 240, 300, 360];

function Board({ entry, index }: { entry: Entry; index: number }) {
  const [ground, letter, trim, edge] = PAINTS[(index * 4 + Math.floor(index / 11)) % PAINTS.length];
  const style = { "--ground": ground, "--letter": letter, "--trim": trim, "--edge": edge, "--size": `${SIZES[index % SIZES.length]}px` } as React.CSSProperties;
  const main = entry.page ?? entry.site ?? entry.repo!;
  const name = <span>{entry.name}</span>;
  return (
    <li className={css.board} style={style} data-hand={index % 5} data-trim={index % 4}>
      <h3>{entry.page ? <Link href={main}>{name}</Link> : <a href={main}>{name}</a>}</h3>
      <p>{entry.line}</p>
      <div className={css.links}>
        {entry.page && <span>Has a shop on the street</span>}
        {!entry.page && entry.site && <span>Open website</span>}
        {!entry.page && !entry.site && <span>Code on GitHub</span>}
        {entry.repo && entry.repo !== main && (
          <a href={entry.repo}>
            Code<span className="sr-only"> for {entry.name}</span>
          </a>
        )}
      </div>
    </li>
  );
}

const BOARDS = DIRECTORY.map((entry, index) => ({ entry, index }));

export function Directory() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const needle = useDeferredValue(query.trim().toLowerCase());
  const found = BOARDS.filter(
    ({ entry }) => (filter === "all" || entry.kind === filter) && (!needle || `${entry.name} ${entry.line}`.toLowerCase().includes(needle)),
  );

  return (
    <section id="projects" className={css.wall} aria-labelledby="projects-title">
      <div className={css.head}>
        <h2 id="projects-title">All {DIRECTORY.length} projects, one wall</h2>
        <div className={css.tools}>
          <div role="group" aria-label="Show" className={css.filters}>
            {FILTERS.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          <label className={css.search}>
            <span className="sr-only">Search projects</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search, for example PDF" autoComplete="off" />
          </label>
        </div>
      </div>
      <p className="sr-only" role="status">
        {found.length} projects shown
      </p>
      {found.length > 0 ? (
        <ul className={css.boards}>
          {found.map(({ entry, index }) => (
            <Board key={entry.name} entry={entry} index={index} />
          ))}
        </ul>
      ) : (
        <p className={css.none}>
          Nothing on the wall matches &quot;{query}&quot;.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            Show everything
          </button>
        </p>
      )}
    </section>
  );
}
