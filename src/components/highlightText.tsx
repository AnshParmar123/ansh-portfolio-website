import { Fragment, type ReactNode } from "react";
import { Hl, type Tone } from "./Highlight";

const TONES: Tone[] = ["lime", "pink", "violet"];

/** Highlight every occurrence of the given phrases inside a plain string. Tones cycle lime → pink → violet. */
export function highlight(text: string, phrases: string[]): ReactNode {
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "g");
  let n = 0;
  return text.split(re).map((part, i) => {
    const idx = phrases.indexOf(part);
    if (idx === -1) return <Fragment key={i}>{part}</Fragment>;
    const k = n++;
    return <Hl key={i} tone={TONES[idx % 3]} delay={k}>{part}</Hl>;
  });
}
