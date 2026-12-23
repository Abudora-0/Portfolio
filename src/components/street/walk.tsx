"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PROJECTS, projectBySlug } from "@/content/projects";
import { STOPS } from "@/street/layout";
import { Bumper } from "./bumper";
import { Contact } from "./contact";
import { Handbill } from "./handbill";
import { Nav } from "./nav";
import { useStreet } from "./street-provider";
import css from "./walk.module.css";

const LAST = STOPS.length - 1;

/** The street on the home page. Scrolling down walks you along it. */
export function Walk() {
  const { walk, enter, setVisible, onMove, pick, cutKite, phase } = useStreet();
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [cuts, setCuts] = useState<{ id: number; x: number; y: number }[]>([]);
  const flat = phase === "flat";

  useEffect(() => {
    const read = () => {
      const street = root.current;
      const view = stage.current;
      if (!street || !view) return;
      const travel = street.offsetHeight - view.offsetHeight;
      const p = Math.min(1, Math.max(0, (scrollY - street.offsetTop) / travel)) * LAST;
      walk(p);
      view.style.setProperty("--p", p.toFixed(3));
      setActive(Math.round(p));
      setVisible(scrollY < street.offsetTop + street.offsetHeight - 4);
    };
    enter(null);
    const first = requestAnimationFrame(read);
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    const stop = onMove((x, scale) => {
      stage.current?.style.setProperty("--x", x.toFixed(3));
      stage.current?.style.setProperty("--s", scale.toFixed(2));
    });
    return () => {
      cancelAnimationFrame(first);
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
      stop();
    };
  }, [walk, enter, setVisible, onMove]);

  const goTo = (index: number) => {
    const street = root.current;
    const view = stage.current;
    if (!street || !view) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: street.offsetTop + ((street.offsetHeight - view.offsetHeight) * index) / LAST, behavior: calm ? "auto" : "smooth" });
  };

  const press = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a, button, input, article")) return;
    const hit = pick(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.kind === "kite") {
      cutKite(hit.index);
      const cut = { id: e.timeStamp, x: e.clientX, y: e.clientY };
      setCuts((c) => [...c, cut]);
      setTimeout(() => setCuts((c) => c.filter((k) => k.id !== cut.id)), 1400);
      return;
    }
    const index = STOPS.findIndex((s) => s.id === hit.id);
    if (index !== active) goTo(index);
    else if (projectBySlug(hit.id)) router.push(`/street/${hit.id}/`);
  };

  const hover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const hit = pick(e.clientX, e.clientY);
    const useful = hit && (hit.kind === "kite" || STOPS[active].id !== hit.id || projectBySlug(hit.id));
    e.currentTarget.style.cursor = useful ? "pointer" : "";
  };

  return (
    <section ref={root} className={css.street} data-flat={flat || undefined} aria-label="The street">
      {!flat && STOPS.map((s, i) => <span key={s.id} id={s.id} className={css.anchor} style={{ top: `calc(var(--step) * ${i})` }} />)}
      {/* The pointer shortcuts repeat what the links below already do. */}
      <div ref={stage} className={css.stage} onClick={press} onPointerMove={hover}>
        <Nav />
        <header className={css.intro}>
          <h1>Abdullah Akbar</h1>
          <p>Windows apps and web apps, made in Lahore. Each shop on this street is something I built.</p>
        </header>
        <p className={css.hint} data-active={active === 0 || undefined}>
          Scroll to walk down the street
        </p>

        {PROJECTS.map((shop, i) => (
          <Notice key={shop.slug} index={i + 1} active={active} flat={flat} goTo={goTo}>
            <Handbill seed={i} paper={shop.paper} ink={shop.ink} title={shop.name} strip={shop.trade}>
              <p>{shop.line}</p>
              <div className={css.actions}>
                <Link href={`/street/${shop.slug}/`} className={css.main}>
                  Step inside<span className="sr-only"> {shop.name}</span>
                </Link>
                <a href={shop.site}>
                  Website<span className="sr-only"> of {shop.name}</span>
                </a>
              </div>
            </Handbill>
            <div className={css.picture} aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shop.shots[0].src} alt="" width={1280} height={800} loading="lazy" />
            </div>
          </Notice>
        ))}

        <Notice index={LAST - 1} active={active} flat={flat} goTo={goTo}>
          <Handbill seed={20} paper="#ffc94d" ink="#7a1512" title="Forty posters" strip="Web Projects">
            <p>Before the apps there were forty small sites and games, all in plain JavaScript with no frameworks. Each poster on this wall is one of them.</p>
            <div className={css.actions}>
              <a href="https://abudora-web.vercel.app" className={css.main}>
                Open all forty
              </a>
              <a href="https://github.com/Abudora-0/Web-Projects">Code</a>
            </div>
          </Handbill>
        </Notice>

        <Notice index={LAST} active={active} flat={flat} goTo={goTo}>
          <Contact />
        </Notice>

        {cuts.map((c) => (
          <b key={c.id} className={css.cut} style={{ left: c.x, top: c.y }} aria-hidden>
            Bo kata!
          </b>
        ))}
        <div className={css.map}>
          <Bumper active={active} goTo={goTo} />
        </div>
      </div>
    </section>
  );
}

interface NoticeProps {
  index: number;
  active: number;
  flat: boolean;
  goTo: (index: number) => void;
  children: React.ReactNode;
}

/** Keeps a handbill next to its shop. Tabbing into one further along walks there. */
function Notice({ index, active, flat, goTo, children }: NoticeProps) {
  const stop = STOPS[index];
  return (
    <div
      id={flat ? stop.id : undefined}
      className={css.notice}
      style={{ "--at": stop.x } as React.CSSProperties}
      data-active={index === active || undefined}
      onFocus={() => index !== active && !flat && goTo(index)}
    >
      {children}
    </div>
  );
}
