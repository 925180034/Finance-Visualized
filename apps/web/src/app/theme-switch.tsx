"use client";

import { useEffect, useRef, useState } from "react";

export default function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  const active = useRef<ViewTransition | null>(null);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function toggle(button: HTMLButtonElement) {
    const root = document.documentElement;
    function apply() {
      const next = root.dataset.theme !== "dark";
      const mode = next ? "dark" : "light";
      root.dataset.theme = mode;
      window.dispatchEvent(new Event("finance-theme"));
      setDark(next);
      try {
        localStorage.setItem("finance-mode", mode);
      } catch {
        // 禁止本地存储时，当前页面仍可切换。
      }
    }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--sky-origin", `${x}px ${y}px`);
    root.style.setProperty("--sky-radius", `${Math.ceil(radius)}px`);
    root.dataset.switching = "";
    const transition = document.startViewTransition(apply);
    active.current = transition;
    // 连续点击时浏览器会跳过上一次动画，只清理最后一次切换。
    transition.ready.catch(() => {});
    transition.finished.then(() => {
      if (active.current !== transition) return;
      active.current = null;
      delete root.dataset.switching;
      root.style.removeProperty("--sky-origin");
      root.style.removeProperty("--sky-radius");
    });
  }

  return (
    <button
      className="theme"
      type="button"
      aria-pressed={dark}
      aria-label="深色模式"
      title={dark ? "切换至日间模式" : "切换至夜间模式"}
      onClick={(event) => toggle(event.currentTarget)}
    >
      <svg viewBox="0 0 64 32" aria-hidden="true">
        <defs>
          <mask id="lunar-shadow">
            <rect width="32" height="32" fill="white" />
            <circle className="shadow-disc" cx="16" cy="16" r="10" fill="black" />
          </mask>
        </defs>
        <g className="stars" fill="var(--honey)">
          <path d="M16 6q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5M29 15q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4" />
          <circle cx="28" cy="8" r="1.25" />
          <circle cx="13" cy="21" r="1.25" />
        </g>
        <g className="luminary">
          <circle className="disc" cx="16" cy="16" r="10.5" mask="url(#lunar-shadow)" />
        </g>
        <g className="clouds" fill="white">
          <path d="M31 17a4 4 0 0 1 4-4 6.5 6.5 0 0 1 12-1 5 5 0 0 1 6 5Z" />
          <path d="M42 24a3 3 0 0 1 3-3 4.5 4.5 0 0 1 8 0 3.5 3.5 0 0 1 4 3Z" />
        </g>
      </svg>
    </button>
  );
}
