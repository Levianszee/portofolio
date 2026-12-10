"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
const revealCleanups = new WeakMap<Element, () => void>();

export const motionRegistry = {
  registerReveal(element: HTMLElement, delay: number) {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    revealCleanups.get(element)?.();
    gsap.set(element, { autoAlpha: 0, y: 12 });
    const tween = gsap.to(element, {
      autoAlpha: 1,
      y: 0,
      duration: 0.2,
      delay,
      ease: "power2.out",
      paused: true,
    });
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top 91%",
      once: true,
      onEnter: () => tween.play(),
    });
    // Display content before it could become an invisible failure on a very fast scroll or blocked script.
    const safety = window.setTimeout(() => tween.play(), 1400);
    const cleanup = () => {
      window.clearTimeout(safety);
      trigger.kill();
      tween.kill();
      gsap.set(element, { clearProps: "all" });
      revealCleanups.delete(element);
    };
    revealCleanups.set(element, cleanup);
    return cleanup;
  },
};

export const MOTION = {
  hover: "150ms",
  entrance: "200ms",
  pageTransition: "300ms",
  hoverEase: "cubic-bezier(0,0,0.2,1)",
  enterEase: "cubic-bezier(0,0,0.2,1)",
  exitEase: "cubic-bezier(0.4,0,1,1)",
} as const;
