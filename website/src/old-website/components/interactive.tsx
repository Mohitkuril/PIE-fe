import { useEffect, useRef, useState, type ReactNode } from "react";

/** Fades + lifts children into view the first time they are scrolled to. */
export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
    >
      {children}
    </div>
  );
}

/** Counts a numeric value up when it enters the viewport. */
export function CountUp({ to, suffix = "", duration = 1200 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

/** Card that tilts subtly toward the pointer and glows where the cursor is. */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-2px)`;
        el.style.setProperty("--mx", `${x * 100}%`);
        el.style.setProperty("--my", `${y * 100}%`);
      }}
      onPointerLeave={() => {
        const el = ref.current;
        if (el) el.style.transform = "";
      }}
      style={{
        backgroundImage:
          "radial-gradient(320px circle at var(--mx,50%) var(--my,0%), color-mix(in oklch, var(--color-primary) 12%, transparent), transparent 65%)",
      }}
      className={`transition-transform duration-200 will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

type Signal = { label: string; tone: "ok" | "warn" | "bad" };
const FEED: Signal[] = [
  { label: "Gaze locked on screen", tone: "ok" },
  { label: "Typing rhythm within baseline", tone: "ok" },
  { label: "Head-down posture detected · 4.2s", tone: "warn" },
  { label: "Answer burst 3.1× baseline WPM", tone: "bad" },
  { label: "LLM-likeness 87% on segment 2", tone: "bad" },
  { label: "Second-device pattern correlated", tone: "bad" },
  { label: "Fullscreen intact · strike 1 of 3", tone: "warn" },
  { label: "Voice cadence stable", tone: "ok" },
];

/** Live-looking integrity feed — shows the engine "thinking" on the marketing page. */
export function IntegrityFeed() {
  const [i, setI] = useState(3);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % FEED.length), 1800);
    return () => clearInterval(id);
  }, []);
  const rows = Array.from({ length: 5 }, (_, k) => FEED[(i + k) % FEED.length]!);
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-[0.18em] text-primary">Integrity stream</p>
        <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="ai-pulse size-2 rounded-full bg-primary" /> live
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {rows.map((s, k) => (
          <div
            key={`${s.label}-${k}`}
            style={{ opacity: 1 - k * 0.16 }}
            className="flex items-center gap-3 rounded-lg border border-border/70 bg-secondary/30 px-3 py-2 text-xs text-muted-foreground transition-all"
          >
            <span
              className={`size-1.5 shrink-0 rounded-full ${
                s.tone === "ok" ? "bg-chart-4" : s.tone === "warn" ? "bg-chart-2" : "bg-primary"
              }`}
            />
            <span className="truncate">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Clickable stepper for the four-stage flow. */
export function FlowExplorer({
  steps,
}: {
  steps: Array<{ step: string; title: string; copy: string }>;
}) {
  const [active, setActive] = useState(0);
  const current = steps[active]!;
  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <div className="space-y-2">
        {steps.map((s, k) => (
          <button
            key={s.step}
            type="button"
            onMouseEnter={() => setActive(k)}
            onClick={() => setActive(k)}
            aria-pressed={k === active}
            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
              k === active
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            <span className="font-mono text-xs text-primary">{s.step}</span>
            {s.title}
          </button>
        ))}
      </div>
      <div className="panel glow-ring p-8">
        <span className="font-mono text-xs text-primary">{current.step}</span>
        <h3 className="mt-3 font-display text-2xl font-bold text-foreground">{current.title}</h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{current.copy}</p>
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${((active + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
