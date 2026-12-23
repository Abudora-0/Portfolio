import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/nav";
import css from "./not-found.module.css";

export const metadata: Metadata = { title: "Shop not found" };

export default function NotFound() {
  return (
    <main id="main" className={css.page}>
      <Nav />
      <div className={css.card}>
        <h1>No such shop</h1>
        <p>There is nothing at this address. It may have been renamed or taken down.</p>
        <p>
          <Link href="/">Walk back to the start of the street</Link>, or <Link href="/#projects">look through all projects</Link>.
        </p>
      </div>
    </main>
  );
}
