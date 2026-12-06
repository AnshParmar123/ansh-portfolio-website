import type { ReactNode } from "react";

export type Tone = "lime" | "pink" | "violet";

/** A hand-drawn-style highlighter mark. Sweeps in when its section scrolls into view. */
export const Hl = ({ children, tone = "lime", delay = 0 }: { children: ReactNode; tone?: Tone; delay?: number }) => (
  <mark className={`hl hl-${tone}`} style={{ ["--hl-delay" as string]: `${0.35 + delay * 0.18}s` }}>
    {children}
  </mark>
);
