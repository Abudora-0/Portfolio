"use client";

import { useState } from "react";
import { EMAIL, PROFILES } from "@/content/me";
import { Handbill } from "./handbill";
import css from "./contact.module.css";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <Handbill seed={21} paper="#ffe9b8" ink="#0d4a39" title="Have some chai" strip="About me, and how to reach me">
      <p>
        I&apos;m Abdullah, a computer science student at UET Lahore, class of 2029. I like software that is small, quick, and keeps your files on your own
        machine. I&apos;m looking for an internship.
      </p>
      <div className={css.mail}>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <button type="button" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <ul className={css.links}>
        {PROFILES.map(([name, href]) => (
          <li key={name}>
            <a href={href}>{name}</a>
          </li>
        ))}
      </ul>
    </Handbill>
  );
}
