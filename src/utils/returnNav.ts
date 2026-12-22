// Remembers where the visitor was in the projects section when they opened a
// case study, so coming back skips the loader and lands where they left off.
// The position is stored relative to #work, because the page above it can
// lay out differently on a fresh load.
const KEY = "cs-return";

/** Call when leaving the homepage for a case-study page. */
export const rememberHomeScroll = () => {
  const work = document.getElementById("work");
  const offset = work ? Math.round(-work.getBoundingClientRect().top) : 0;
  sessionStorage.setItem(KEY, String(offset));
};

/** Call from a case-study page's "back to projects" link. */
export const markReturnToProjects = () => {
  if (sessionStorage.getItem(KEY) === null) sessionStorage.setItem(KEY, "0");
};

const consume = (): number | null => {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(KEY);
  if (raw === null || window.location.pathname !== "/") return null;
  sessionStorage.removeItem(KEY);
  return Number(raw) || 0;
};

/** Read once per page load, before anything renders. */
export const returnTarget = consume();

export const restoreHomeScroll = () => {
  if (returnTarget === null) return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let userScrolled = false;
  const stop = () => { userScrolled = true; };
  ["wheel", "touchstart", "keydown"].forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
  const go = () => {
    const work = document.getElementById("work");
    if (!work || userScrolled) return;
    const top = work.getBoundingClientRect().top + window.scrollY + returnTarget;
    window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
  };
  // Re-apply while late sections settle the layout; stops once the visitor scrolls.
  [50, 200, 500, 1000, 1600].forEach((ms) => window.setTimeout(go, ms));
};
