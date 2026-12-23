import { EMAIL, PROFILES } from "@/content/me";
import css from "./footer.module.css";

export function Footer() {
  return (
    <footer className={css.road}>
      <div className={css.kerb} />
      <div className={css.inner}>
        <p className={css.close}>Shop&apos;s open. Write to me.</p>
        <a className={css.mail} href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <ul>
          {PROFILES.map(([name, href]) => (
            <li key={name}>
              <a href={href}>{name}</a>
            </li>
          ))}
        </ul>
        <p className={css.small}>Abdullah Akbar, Lahore, 2026. The street is drawn live in your browser with three.js, and the signs are painted from code.</p>
      </div>
    </footer>
  );
}
