import { useEffect, type RefObject } from "react";

type Engine = typeof import("./motionEngine");
export let motion: Engine | undefined;

/** Keep triggers local to this route, including on colour-mode and viewport changes. */
export function useStoryMotion(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const page = root.current;
    if (!page || !window.matchMedia) return;
    let dispose: (() => void) | undefined;
    let active = true;
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    function load() {
      if (!preference.matches) {
        dispose?.();
        dispose = undefined;
        motion = undefined;
        return;
      }
      if (dispose) return;
      void import("./motionEngine").then(engine => {
        if (!active || dispose || !page || !preference.matches) return;
        motion = engine;
        dispose = animate(page, engine);
      }).catch(() => {
        // The page remains usable if the optional animation chunk is unavailable.
      });
    }
    load();
    preference.addEventListener("change", load);
    return () => {
      active = false;
      preference.removeEventListener("change", load);
      dispose?.();
      motion = undefined;
    };
  }, [root]);
}

function animate(page: HTMLDivElement, { gsap, ScrollTrigger }: Engine) {
    const media = gsap.matchMedia(page);
    const all = (selector: string, scope: Element = page) => Array.from(scope.querySelectorAll<HTMLElement>(selector));

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".ph-progress", { scaleX: 0 }, {
        scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", refreshPriority: -1, scrub: true },
      });

      const drift = gsap.to(".ph-float", {
        y: -7, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true,
        stagger: .34, delay: 1.4, paused: true,
      });
      ScrollTrigger.create({
        trigger: ".ph-machine", animation: drift, start: "top bottom", end: "bottom top",
        toggleActions: "play pause resume pause",
      });
      gsap.to(".ph-machine", {
        yPercent: 10, scale: .9, ease: "none",
        scrollTrigger: { trigger: ".ph-scene", start: "top top", end: "bottom top", scrub: .5 },
      });

      // A connector traces the handoff from screening to interview, then back to the report.
      for (const line of all("[data-thread]")) {
        gsap.fromTo(line, { strokeDashoffset: 100 }, {
          strokeDashoffset: 0, ease: "none",
          scrollTrigger: { trigger: line.closest(".ph-handoff"), start: "top 85%", end: "bottom 42%", scrub: .3 },
        });
      }
      // Carry the same accent across the wider dividers at the end of the walkthrough.
      for (const section of all(".ph-plans, .ph-contact")) {
        gsap.fromTo(section, { "--divider": "0%" }, {
          "--divider": "100%", ease: "none",
          scrollTrigger: { trigger: section, start: "top 94%", end: "top 25%", scrub: .4 },
        });
      }
      for (const section of all("[data-chapter]")) {
        const rows = all("[data-rise]", section);
        const art = section.querySelector("[data-art]");
        gsap.from(rows, {
          y: 32, opacity: 0, stagger: .095, duration: .75, ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 84%", once: true },
        });
        if (art) {
          gsap.from(art, {
            y: 48, scale: .94, rotationX: 6, transformPerspective: 1000, ease: "power2.out",
            scrollTrigger: { trigger: art, start: "top 97%", end: "top 48%", scrub: .55 },
          });
        }
      }
      // Settle the interactive workspace into place even if the visitor stops scrolling.
      gsap.from(".ph-w-window", {
        y: 32, scale: .98, opacity: 0, duration: .7, ease: "power3.out",
        scrollTrigger: { trigger: ".ph-w-window", start: "top 91%", once: true },
      });
      gsap.from(".ph-radar-area", {
        scale: .12, svgOrigin: "180 133", ease: "power3.out", duration: 1.1,
        scrollTrigger: { trigger: ".ph-radar", start: "top 83%", once: true },
      });
      gsap.fromTo(".ph-video > svg", {
        clipPath: "inset(0% 35% 0% 35% round 100px)",
      }, {
        clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power1.out",
        scrollTrigger: { trigger: ".ph-video", start: "top 95%", end: "top 58%", scrub: .35 },
      });
      gsap.from(".ph-score i", {
        scaleX: 0, duration: .9, stagger: .13, ease: "power2.out",
        scrollTrigger: { trigger: ".ph-score", start: "top 85%", once: true },
      });
    });

    // Only hold the report when all three rows fit below the navigation.
    media.add("(min-width: 1000px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)", () => {
      const frame = page.querySelector<HTMLElement>(".ph-report-frame");
      if (!frame || frame.offsetHeight + 100 > window.innerHeight) return;
      const notes = all(".ph-review li", frame);
      const rows = all(".ph-report-row", frame);
      const sequence = gsap.timeline({
        scrollTrigger: {
          trigger: frame, start: "center center+=40", end: "+=75%", pin: true,
          scrub: .42, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1,
        },
      });
      rows.forEach((row, index) => {
        sequence.to(row, { "--active": 1, duration: .22 }, index)
          .to(notes[index], { x: 10, color: "var(--red)", duration: .22 }, index)
          .to(row, { "--active": 0, duration: .22 }, index + .8)
          .to(notes[index], { x: 0, color: "var(--ink)", duration: .22 }, index + .8);
      });
    });

    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const machine = page.querySelector<HTMLElement>(".ph-machine");
      if (!machine) return;
      const x = gsap.quickTo(".ph-brain", "x", { duration: .7, ease: "power3.out" });
      const y = gsap.quickTo(".ph-brain", "y", { duration: .7, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const box = machine.getBoundingClientRect();
        x(((e.clientX-box.left) / box.width - .5) * 16);
        y(((e.clientY-box.top) / box.height - .5) * 16);
      };
      const reset = () => { x(0); y(0); };
      machine.addEventListener("pointermove", move);
      machine.addEventListener("pointerleave", reset);
      return () => {
        machine.removeEventListener("pointermove", move);
        machine.removeEventListener("pointerleave", reset);
      };
    });
    return () => media.revert();
}
