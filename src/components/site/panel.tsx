import Link from "next/link";
import type { Feature } from "@/content/featured";
import css from "./panel.module.css";

/** One project on the front page, painted in its own two colours. */
export function Panel({ feature }: { feature: Feature }) {
  const { slug, proof, wide, ground, project } = feature;
  const { name, line, site, repo, shots } = project;
  const [builtWith] = project.particulars.filter(([label]) => label === "Built with").map(([, value]) => value);
  const shot = shots[0];
  const page = `/work/${slug}/`;
  return (
    <article className={css.panel} data-wide={wide} data-ground={ground} style={{ "--paper": project.paper, "--ink": project.ink } as React.CSSProperties}>
      <div className={css.text}>
        <h3>
          <Link href={page}>{name}</Link>
        </h3>
        <div>
          <p className={css.line}>{line}</p>
          <p>{proof}</p>
          <p className={css.tools}>{builtWith}</p>
          <p className={css.links}>
            <Link href={page}>
              How it works<span className="sr-only">: {name}</span>
            </Link>
            <a href={site}>
              Website<span className="sr-only"> of {name}</span>
            </a>
            {repo && (
              <a href={repo}>
                Code<span className="sr-only"> of {name}</span>
              </a>
            )}
          </p>
        </div>
      </div>
      <Link href={page} className={css.picture} tabIndex={-1} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={wide ? shot.src : shot.close} alt="" width={wide ? 1920 : 1200} height={wide ? 1200 : 675} loading="lazy" />
      </Link>
    </article>
  );
}
