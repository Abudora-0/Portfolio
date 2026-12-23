"use client";

import { useEffect, useState } from "react";
import type { Shop } from "@/content/shops";
import type { ShopSlug } from "@/street/layout";
import { useStreet } from "./street-provider";
import css from "./shop-scene.module.css";

/** Walks the camera into the shop, and swaps the picture on its screen. */
export function ShopScene({ slug, name, shots }: { slug: ShopSlug; name: string; shots: Shop["shots"] }) {
  const { enter, show, setVisible, phase } = useStreet();
  const [picked, setPicked] = useState(0);

  useEffect(() => {
    setVisible(true);
    enter(slug);
  }, [enter, setVisible, slug]);

  useEffect(() => {
    if (phase === "open") show(slug, shots[picked].src);
  }, [phase, show, slug, shots, picked]);

  return (
    <div className={css.shots}>
      {phase === "flat" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shots[picked].src} alt={`${name}: ${shots[picked].label}`} width={1280} height={800} />
      )}
      {shots.length > 1 && (
        <div role="group" aria-label="Put a screenshot on display in the shop" className={css.row}>
          {shots.map((s, i) => (
            <button key={s.src} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt="" width={1280} height={800} loading="lazy" />
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
