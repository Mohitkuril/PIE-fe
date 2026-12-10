import { useEffect, useRef, useState } from "react";

/** True when the visitor hasn't asked for reduced motion. Without matchMedia (tests) it counts as "no motion". */
export function motionAllowed() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

/**
 * Returns a ref and whether its element has scrolled into view (once, then it stays true). Where
 * IntersectionObserver doesn't exist the element counts as already in view, so nothing stays hidden.
 */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return [ref, shown] as const;
}
