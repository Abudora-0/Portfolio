import Link from "next/link";
import type { ShopSlug } from "@/street/layout";
import css from "./nav.module.css";

/** Enamel street plates in the top corner. */
export function Nav({ back }: { back?: ShopSlug }) {
  return (
    <nav className={css.plates} aria-label="Main">
      {back ? <Link href={`/street/#${back}`}>Back to the street</Link> : <Link href="/">Leave the street</Link>}
      <Link href="/street/#projects">All projects</Link>
      <Link href="/street/#chai">Contact</Link>
    </nav>
  );
}
