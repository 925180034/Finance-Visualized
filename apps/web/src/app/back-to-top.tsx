"use client";

import { useEffect, useRef } from "react";

export default function BackToTop() {
  const button = useRef<HTMLButtonElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const control = button.current;
    const indicator = ring.current;
    if (!control || !indicator) return;

    const update = () => {
      const root = document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      const threshold = Math.min(400, root.clientHeight * 0.55, range * 0.6);
      const visible = range > 0 && scrollY > threshold;
      control.toggleAttribute("data-visible", visible);
      if (visible) indicator.style.strokeDashoffset = String(Math.max(0, 1 - scrollY / range));
    };

    // 翻页、切换图库筛选或展开题解后，页面高度也会改变。
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  function returnToTop() {
    document.querySelector<HTMLAnchorElement>(".brand")?.focus({ preventScroll: true });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <button
      ref={button}
      type="button"
      className="back-top"
      aria-label="回到顶部"
      onClick={returnToTop}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" stroke="var(--rule)" />
        <circle
          ref={ring}
          cx="24"
          cy="24"
          r="21"
          stroke="var(--accent)"
          transform="rotate(-90 24 24)"
          pathLength="1"
          strokeDasharray="1"
        />
        <path d="M16 25l8-8 8 8M24 17v16" strokeWidth="2.3" />
      </svg>
    </button>
  );
}
