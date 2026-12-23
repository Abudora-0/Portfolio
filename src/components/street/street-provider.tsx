"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { StreetEngine, Target } from "@/street/engine";
import type { ShopSlug } from "@/street/layout";
import { FIRST_SHOTS } from "@/content/projects";
import css from "./street-provider.module.css";

/** closed: still loading behind the shutter. flat: no WebGL, plain pictures instead. */
export type Phase = "closed" | "open" | "flat";

interface Street {
  phase: Phase;
  /** Hour picked on the slider, or null for the live time in Lahore. */
  hour: number | null;
  setHour: (hour: number | null) => void;
  walk: (progress: number) => void;
  enter: (slug: ShopSlug | null) => void;
  show: (slug: ShopSlug, src: string) => void;
  setVisible: (visible: boolean) => void;
  pick: (clientX: number, clientY: number) => Target | null;
  cutKite: (index: number) => void;
  /** Called on every drawn frame. Returns an unsubscribe function. */
  onMove: (fn: (x: number, scale: number) => void) => () => void;
}

const Context = createContext<Street | null>(null);

export function useStreet() {
  const street = useContext(Context);
  if (!street) throw new Error("useStreet needs a StreetProvider above it");
  return street;
}

export function StreetProvider({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<StreetEngine | null>(null);
  // Where the camera should be once the engine has loaded.
  const wanted = useRef({ progress: 0, slug: null as ShopSlug | null, hour: null as number | null, visible: true });
  const movers = useRef(new Set<(x: number, scale: number) => void>());
  const [phase, setPhase] = useState<Phase>("closed");
  const [hour, setHourState] = useState<number | null>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let alive = true;
    const observer = new ResizeObserver(() => engine.current?.resize());
    const point = (e: PointerEvent) => {
      if (e.pointerType === "mouse") engine.current?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    const visibility = () => engine.current?.setVisible(wanted.current.visible && !document.hidden);

    import("@/street/engine")
      .then(({ StreetEngine }) => {
        if (!alive) return;
        const e = new StreetEngine({
          canvas: node,
          calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
          shots: FIRST_SHOTS,
          onReady: () => setPhase("open"),
          onMove: (x, scale) => movers.current.forEach((fn) => fn(x, scale)),
        });
        engine.current = e;
        const { progress, slug, hour: h } = wanted.current;
        e.setHour(h);
        e.setProgress(progress, true);
        if (slug) e.setDetail(slug, true);
        observer.observe(node);
        addEventListener("pointermove", point, { passive: true });
        document.addEventListener("visibilitychange", visibility);
      })
      .catch(() => alive && setPhase("flat"));

    return () => {
      alive = false;
      observer.disconnect();
      removeEventListener("pointermove", point);
      document.removeEventListener("visibilitychange", visibility);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  const setHour = useCallback((h: number | null) => {
    wanted.current.hour = h;
    engine.current?.setHour(h);
    setHourState(h);
  }, []);

  const actions = useMemo(
    () => ({
      walk: (progress: number) => {
        wanted.current.progress = progress;
        engine.current?.setProgress(progress);
      },
      enter: (slug: ShopSlug | null) => {
        wanted.current.slug = slug;
        engine.current?.setDetail(slug);
      },
      show: (slug: ShopSlug, src: string) => engine.current?.show(slug, src),
      setVisible: (visible: boolean) => {
        wanted.current.visible = visible;
        engine.current?.setVisible(visible && !document.hidden);
      },
      pick: (x: number, y: number) => {
        const height = canvas.current?.clientHeight || innerHeight;
        return engine.current?.pick((x / innerWidth) * 2 - 1, 1 - (y / height) * 2) ?? null;
      },
      cutKite: (i: number) => engine.current?.cutKite(i),
      onMove: (fn: (x: number, scale: number) => void) => {
        movers.current.add(fn);
        return () => {
          movers.current.delete(fn);
        };
      },
    }),
    [],
  );
  const street = useMemo<Street>(() => ({ ...actions, phase, hour, setHour }), [actions, phase, hour, setHour]);

  return (
    <Context.Provider value={street}>
      <div className={css.scene} data-phase={phase} aria-hidden>
        <canvas ref={canvas} className={css.canvas} />
      </div>
      <div className={css.shutter} data-phase={phase} aria-hidden>
        <div className={css.lettering}>
          <b>Abudora</b>
          <span>Opening up</span>
        </div>
        <i className={css.handle} />
      </div>
      <div data-phase={phase} className={css.page}>
        {children}
      </div>
      <noscript>
        <style>{`.${css.shutter}{display:none!important}`}</style>
      </noscript>
    </Context.Provider>
  );
}
