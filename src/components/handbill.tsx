import css from "./handbill.module.css";

/** Ragged lower edge, the same every time for the same seed. */
function torn(seed: number) {
  const points = ["0 0", "100% 0"];
  const steps = 26;
  for (let i = steps; i >= 0; i--) {
    const n = Math.sin((seed + 1) * 91.7 + i * 47.3) * 43758.5;
    points.push(`${((i / steps) * 100).toFixed(1)}% calc(100% - ${((n - Math.floor(n)) * 9).toFixed(1)}px)`);
  }
  return `polygon(${points.join(", ")})`;
}

interface Props {
  seed: number;
  paper: string;
  ink: string;
  title: string;
  strip: string;
  children: React.ReactNode;
}

/** A one-ink notice on cheap coloured paper, pasted up slightly crooked. */
export function Handbill({ seed, paper, ink, title, strip, children }: Props) {
  const tilt = [-1.3, 0.8, -0.6, 1.2, -1, 0.5][seed % 6];
  return (
    <article className={css.bill} style={{ "--paper": paper, "--ink": ink, "--tilt": `${tilt}deg` } as React.CSSProperties}>
      <div className={css.paper} style={{ clipPath: torn(seed) }}>
        <h2 data-long={title.length > 9 || undefined}>{title}</h2>
        <p className={css.strip}>{strip}</p>
        <div className={css.body}>{children}</div>
      </div>
    </article>
  );
}
