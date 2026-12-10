import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { CountUp, HoverCard, Reveal } from "./motion";

let observed: Array<(entries: Array<{ isIntersecting: boolean }>) => void> = [];

function setMotion(allowed: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: allowed && query.includes("no-preference"),
    media: query, onchange: null, addListener: () => {}, removeListener: () => {},
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

beforeEach(() => {
  observed = [];
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) { observed.push(cb); }
    observe() {}
    disconnect() {}
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("Reveal", () => {
  it("starts hidden and shows once it scrolls into view", () => {
    setMotion(true);
    render(<Reveal><p>hello</p></Reveal>);
    const box = screen.getByText("hello").parentElement!;
    expect(box.getAttribute("data-shown")).toBe("false");
    act(() => observed[0]([{ isIntersecting: true }]));
    expect(box.getAttribute("data-shown")).toBe("true");
  });

  it("uses the stagger class for lists", () => {
    setMotion(true);
    render(<Reveal as="ul" stagger><li>a</li></Reveal>);
    expect(screen.getByRole("list").className).toContain("piehire-stagger");
  });

  it("is already shown where IntersectionObserver is missing", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Reveal><p>hello</p></Reveal>);
    expect(screen.getByText("hello").parentElement!.getAttribute("data-shown")).toBe("true");
  });
});

describe("CountUp", () => {
  it("counts from 0 up to the real number when it scrolls into view", () => {
    vi.useFakeTimers();
    setMotion(true);
    render(<CountUp to={6} />);
    expect(document.querySelector('[aria-hidden="true"]')!.textContent).toBe("0");
    act(() => observed[0]([{ isIntersecting: true }]));
    act(() => { vi.advanceTimersByTime(1500); });
    expect(document.querySelector('[aria-hidden="true"]')!.textContent).toBe("6");
    expect(screen.getByText("6", { selector: ".sr-only" })).toBeTruthy();
  });

  it("shows the number at once when reduced motion is on", () => {
    setMotion(false);
    render(<CountUp to={6} />);
    expect(document.querySelector('[aria-hidden="true"]')!.textContent).toBe("6");
  });
});

describe("HoverCard", () => {
  /** jsdom has no PointerEvent, so the pointer type is added to the event by hand. */
  function pointer(el: HTMLElement, type: "mouse" | "touch", x: number, y: number) {
    const event = createEvent.pointerMove(el);
    Object.defineProperties(event, { pointerType: { value: type }, clientX: { value: x }, clientY: { value: y } });
    fireEvent(el, event);
  }

  function rect(el: HTMLElement) {
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
  }

  it("tilts toward the mouse and resets on leave", () => {
    setMotion(true);
    render(<HoverCard tilt><p>card</p></HoverCard>);
    const card = screen.getByText("card").parentElement!;
    rect(card);
    pointer(card, "mouse", 90, 10);
    expect(card.style.transform).toContain("rotateY");
    expect(card.style.getPropertyValue("--mx")).toBe("90%");
    fireEvent.pointerLeave(card);
    expect(card.style.transform).toBe("");
  });

  it("ignores touch and reduced motion", () => {
    setMotion(true);
    render(<HoverCard tilt><p>card</p></HoverCard>);
    const card = screen.getByText("card").parentElement!;
    rect(card);
    pointer(card, "touch", 90, 10);
    expect(card.style.transform).toBe("");
    cleanup();
    setMotion(false);
    render(<HoverCard tilt><p>card</p></HoverCard>);
    const again = screen.getByText("card").parentElement!;
    rect(again);
    pointer(again, "mouse", 90, 10);
    expect(again.style.transform).toBe("");
  });
});
