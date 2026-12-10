import { createElement, useEffect, useRef, useState, type PointerEvent, type ReactNode, type Ref } from "react";
import { cn } from "@pie/ui";
import { motionAllowed, useInView } from "./use-in-view";

/**
 * Fades and lifts its content in the first time it scrolls into view. With `stagger`, each child
 * does it in turn (the lists and card grids). The styles live in website.css and only apply when
 * the visitor hasn't asked for reduced motion.
 */
export function Reveal({ as = "div", stagger, className, children }: { as?: "div" | "ul" | "ol"; stagger?: boolean; className?: string; children: ReactNode }) {
  const [ref, shown] = useInView<HTMLElement>();
  return createElement(as, { ref: ref as Ref<never>, "data-shown": shown, className: cn(stagger ? "piehire-stagger" : "piehire-reveal", className) }, children);
}

/** Counts up to a real number when it scrolls into view. Shows the number at once for reduced motion. */
export function CountUp({ to, duration = 1200 }: { to: number; duration?: number }) {
  const [ref, shown] = useInView<HTMLSpanElement>();
  const [n, setN] = useState(() => (motionAllowed() ? 0 : to));
  useEffect(() => {
    if (!motionAllowed()) {
      setN(to);
      return;
    }
    if (!shown) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, to, duration]);
  return (
    <span ref={ref}>
      <span aria-hidden="true">{n}</span>
      <span className="sr-only">{to}</span>
    </span>
  );
}

/**
 * A surface with a soft light that follows the mouse. With `tilt` it also leans toward the pointer.
 * Touch input and reduced motion get neither, so scrolling on a phone is never fought.
 */
export function HoverCard({ tilt, className, children }: { tilt?: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || !motionAllowed()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (tilt) el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg) translateY(-3px)`;
  }
  function leave() {
    if (ref.current) ref.current.style.transform = "";
  }
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={cn("piehire-spot group", tilt && "transition-transform duration-200 will-change-transform", className)}>
      {children}
    </div>
  );
}
