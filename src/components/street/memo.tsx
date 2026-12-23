import Link from "next/link";
import type { Project } from "@/content/projects";
import { PROJECTS } from "@/content/projects";
import { Nav } from "./nav";
import { ShopScene } from "./shop-scene";
import css from "./memo.module.css";

/** A project page, written up as the shop's cash memo. */
export function Memo({ shop }: { shop: Project }) {
  const next = PROJECTS[(PROJECTS.indexOf(shop) + 1) % PROJECTS.length];
  const sign = (slug: string) => (slug === "hidayah" ? "/street/band-hidayah.webp" : `/street/sign-${slug}.webp`);
  return (
    <main id="main" className={css.page} style={{ "--paper": shop.paper, "--ink": shop.ink } as React.CSSProperties}>
      <Nav back={shop.slug} />
      <article className={css.memo}>
        <header className={css.head}>
          <p className={css.form}>Cash memo</p>
          <h1 data-long={shop.name.length > 9 || undefined}>{shop.name}</h1>
          <p className={css.line}>{shop.line}</p>
          <div className={css.actions}>
            <a href={shop.site} className={css.main}>
              Open the website
            </a>
            {shop.repo && <a href={shop.repo}>Read the code</a>}
          </div>
        </header>

        <ShopScene slug={shop.slug} name={shop.name} shots={shop.shots} />

        <table className={css.items}>
          <caption className="sr-only">Particulars of {shop.name}</caption>
          <thead>
            <tr>
              <th scope="col">Particulars</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {shop.particulars.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className={css.story}>
          <h2>What it does</h2>
          {shop.what.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h2>{shop.hard.title}</h2>
          {shop.hard.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>

        <p className={css.terms}>
          <b>Goods sold as seen.</b> {shop.limits}
        </p>
      </article>

      <Link href={`/street/${next.slug}/`} className={css.next}>
        <span>Next door</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sign(next.slug)} alt={`${next.name}, ${next.trade}`} width={1400} height={300} loading="lazy" />
      </Link>
    </main>
  );
}
