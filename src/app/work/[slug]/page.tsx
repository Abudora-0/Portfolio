import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/header";
import { Shots } from "@/components/site/shots";
import { FEATURED } from "@/content/featured";
import { EMAIL } from "@/content/me";
import css from "./page.module.css";

type Params = { params: Promise<{ slug: string }> };

const find = async (params: Params["params"]) => {
  const { slug } = await params;
  return FEATURED.findIndex((f) => f.slug === slug);
};

export const dynamicParams = false;

export const generateStaticParams = () => FEATURED.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const feature = FEATURED[await find(params)];
  if (!feature) return {};
  const { name, line } = feature.project;
  const path = `/work/${feature.slug}/`;
  return {
    title: name,
    description: line,
    alternates: { canonical: path },
    openGraph: { type: "article", siteName: "Abdullah Akbar", title: `${name} by Abdullah Akbar`, description: line, url: path, images: ["/og.jpg"] },
  };
}

export default async function WorkPage({ params }: Params) {
  const index = await find(params);
  if (index < 0) notFound();
  const { project, slug } = FEATURED[index];
  const next = FEATURED[(index + 1) % FEATURED.length];
  const { name, line, site, repo } = project;

  return (
    <div style={{ "--paper": project.paper, "--ink": project.ink } as React.CSSProperties}>
      <main id="main">
        <div className={css.top}>
          <Header />
          <div className={css.head}>
            <h1>{name}</h1>
            <div>
              <p className={css.line}>{line}</p>
              <p className={css.links}>
                <a href={site}>Open the website</a>
                {repo && <a href={repo}>Read the code</a>}
              </p>
            </div>
          </div>
          <Shots key={slug} name={name} shots={project.shots} />
        </div>

        <div className={css.body}>
          <div className={css.story}>
            <h2>What it does</h2>
            {project.what.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <h2>{project.hard.title}</h2>
            {project.hard.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <h2>Where it falls short</h2>
            <p>{project.limits}</p>
          </div>
          <dl className={css.facts}>
            {project.particulars.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>

      <Link href={`/work/${next.slug}/`} className={css.next} style={{ "--paper": next.project.paper, "--ink": next.project.ink } as React.CSSProperties}>
        <span className={css.label}>
          Next project
          <b>{next.project.name}</b>
          {next.short}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={next.project.shots[0].close} alt="" width={1200} height={675} loading="lazy" />
      </Link>
      <footer className={css.foot}>
        <Link href="/#work">All selected work</Link>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </footer>
    </div>
  );
}
