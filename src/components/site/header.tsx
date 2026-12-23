import Link from "next/link";
import css from "./header.module.css";

export function Header({ home = false }: { home?: boolean }) {
  return (
    <header className={css.header}>
      <nav aria-label="Main">
        {!home && (
          <Link href="/" className={css.name}>
            Abdullah Akbar
          </Link>
        )}
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/#contact">Contact</Link>
        <Link href="/street/" className={css.street}>
          Visit the 3D street
        </Link>
      </nav>
    </header>
  );
}
