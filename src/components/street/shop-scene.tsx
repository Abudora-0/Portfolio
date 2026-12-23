"use client";

import { useEffect, useState } from "react";
import type { Shot } from "@/content/projects";
import type { ShopSlug } from "@/street/layout";
import { useStreet } from "./street-provider";
import { Viewer } from "../viewer";
import css from "./shop-scene.module.css";

/** Walks the camera into the shop, and swaps the picture on its screen. */
export function ShopScene({ slug, name, shots }: { slug: ShopSlug; name: string; shots: Shot[] }) {
  const { enter, show, setVisible, pick, phase } = useStreet();
  const [picked, setPicked] = useState(0);
  const [large, setLarge] = useState(false);

  useEffect(() => {
    setVisible(true);
    enter(slug);
  }, [enter, setVisible, slug]);

  useEffect(() => {
    if (phase === "open") show(slug, shots[picked].close);
  }, [phase, show, slug, shots, picked]);

  // The shop itself is behind the page, so clicks on it arrive at the document.
  useEffect(() => {
    const onShop = (e: MouseEvent) => {
      if ((e.target as Element).closest("article, a, button, dialog")) return false;
      const hit = pick(e.clientX, e.clientY);
      return hit?.kind === "stop" && hit.id === slug;
    };
    const press = (e: MouseEvent) => {
      if (onShop(e)) setLarge(true);
    };
    const hover = (e: MouseEvent) => {
      document.documentElement.style.cursor = onShop(e) ? "zoom-in" : "";
    };
    document.addEventListener("click", press);
    document.addEventListener("mousemove", hover);
    return () => {
      document.removeEventListener("click", press);
      document.removeEventListener("mousemove", hover);
      document.documentElement.style.cursor = "";
    };
  }, [pick, slug]);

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
              <img src={s.close} alt="" width={1200} height={675} loading="lazy" />
              {s.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className={css.enlarge} onClick={() => setLarge(true)}>
        {shots.length > 1 ? "See the screenshots full size" : "See the screenshot full size"}
      </button>
      {large && <Viewer name={name} shots={shots} picked={picked} onPick={setPicked} onClose={() => setLarge(false)} />}
    </div>
  );
}
