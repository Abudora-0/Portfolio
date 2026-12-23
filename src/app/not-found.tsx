import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import css from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className={css.page}>
      <Header />
      <main id="main" className={css.text}>
        <h1>Nothing at this address</h1>
        <p>The page may have been renamed or taken down.</p>
        <p>
          <Link href="/">Go to the front page</Link>, or <Link href="/street/#projects">look through all my projects</Link>.
        </p>
      </main>
    </div>
  );
}
