import Link from "next/link";
import { CopyEmail } from "@/components/copy-email";
import { Header } from "@/components/site/header";
import { Panel } from "@/components/site/panel";
import { Windows } from "@/components/site/windows";
import { DIRECTORY } from "@/content/directory";
import { FEATURED } from "@/content/featured";
import { ALSO_USED, BACKGROUND, EMAIL, PROFILES, TOOLS } from "@/content/me";
import { projectBySlug } from "@/content/projects";
import css from "./page.module.css";

export default function Home() {
  return (
    <div className={css.site}>
      <div className={css.top}>
        <Header home />
        <div className={css.hero}>
          <div className={css.intro}>
            <h1>Abdullah Akbar</h1>
            <p className={css.lead}>I&apos;m a full stack developer in Lahore. I build web apps, and Windows apps small enough to forget they&apos;re running.</p>
            <p>I study computer science at UET Lahore, and I&apos;m looking for a software engineering internship.</p>
            <p className={css.actions}>
              <a href={`mailto:${EMAIL}`} className={css.main}>
                Email me
              </a>
              {PROFILES.slice(0, 2).map(([name, href]) => (
                <a key={name} href={href}>
                  {name}
                </a>
              ))}
            </p>
          </div>
          <Windows />
        </div>
      </div>

      <main id="main">
        <section id="work" className={css.work} aria-label="Work">
          {FEATURED.map((feature) => (
            <Panel key={feature.slug} feature={feature} />
          ))}
        </section>

        <section id="about" className={css.about} aria-labelledby="about-title">
          <div className={css.story}>
            <h2 id="about-title">I like finishing things</h2>
            <p>
              I started out setting up websites for shops and small businesses in Lahore. Now I mostly build tools I want to use myself, and I don&apos;t stop at a
              demo: the web apps are live, and the Windows apps have installers.
            </p>
            <p>
              I care about software that opens fast, keeps your files on your own machine, and tells you before it does something you can&apos;t undo. That usually
              means more time on the parts nobody sees.
            </p>
          </div>

          <div>
            <h3>Background</h3>
            <ol className={css.background}>
              {BACKGROUND.map(({ when, what, where, note }) => (
                <li key={what}>
                  <span>{when}</span>
                  <div>
                    <b>{what}</b>
                    <p>{where}</p>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={css.tools}>
            <h3>What I&apos;ve used, and where</h3>
            <dl>
              {TOOLS.map(([tool, slugs]) => (
                <div key={tool}>
                  <dt>{tool}</dt>
                  <dd>
                    {slugs.map((slug) => (
                      <Link key={slug} href={`/work/${slug}/`}>
                        {projectBySlug(slug)!.name}
                      </Link>
                    ))}
                  </dd>
                </div>
              ))}
              <div>
                <dt>In other projects</dt>
                <dd>{ALSO_USED}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={css.street} aria-labelledby="street-title">
          <Link href="/street/" className={css.view} tabIndex={-1} aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/street/view.webp" alt="" width={2400} height={1000} loading="lazy" />
          </Link>
          <div className={css.door}>
            <h2 id="street-title">There&apos;s a 3D version of this site</h2>
            <div>
              <p>
                It&apos;s a shopping street in Lahore, drawn live in your browser. Every project is a shop with a hand-painted sign, and the light follows the real time
                here. All {DIRECTORY.length} of my projects are on a wall at the end.
              </p>
              <Link href="/street/" className={css.walk}>
                Walk down the street
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className={css.contact}>
        <h2>Write to me</h2>
        <p className={css.mail}>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <CopyEmail />
        </p>
        <ul>
          {PROFILES.map(([name, href]) => (
            <li key={name}>
              <a href={href}>{name}</a>
            </li>
          ))}
        </ul>
        <p className={css.sign}>Abdullah Akbar, Lahore, 2026</p>
      </footer>
    </div>
  );
}
