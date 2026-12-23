"use client";
import { visit } from "@finance-visualized/knowledge/study";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Mark, Note, StorageNotice } from "../../study/controls";
import { Icon } from "../../study/icons";
import { edit, position, update, useStudy } from "../../study/store";

function useReading(id: string) {
  useEffect(() => {
    const url = new URL(location.href);
    const route = url.searchParams.get("path");
    const path = route && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route) ? route : undefined;
    const saved = position(id);
    update((data) => visit(data, id, path, new Date()));

    let pending: number | undefined;
    let timer: number | undefined;
    const range = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
    function flush() {
      clearTimeout(timer);
      if (pending !== undefined) edit(id, { position: pending });
      pending = undefined;
    }
    function remember() {
      if (location.pathname !== url.pathname || document.hidden) return;
      const height = range();
      if (!height) return;
      pending = Math.max(0, Math.min(1, scrollY / height));
      clearTimeout(timer);
      timer = window.setTimeout(flush, 250);
    }
    // 等字号和路由的滚动处理完成。章节链接、图解收藏等明确的锚点优先。
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (saved && !location.hash && location.pathname === url.pathname && scrollY === 0) {
          window.scrollTo({ top: saved * range(), behavior: "instant" });
        }
        window.addEventListener("scroll", remember, { passive: true });
      });
    });
    window.addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [id]);
}
export function Reading({ id, children }: { id: string; children: ReactNode }) {
  useReading(id);
  const { font } = useStudy();
  return (
    <main id="main" className="reader" data-font={font}>
      {children}
    </main>
  );
}
export function Toolbar({ id, title }: { id: string; title: string }) {
  const { font } = useStudy();
  const [focus, setFocus] = useState(false);
  const sizes = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (sizes.current?.open) {
        sizes.current.open = false;
        return;
      }
      setFocus(false);
    }
    function outside(e: Event) {
      if (sizes.current?.open && !sizes.current.contains(e.target as Node))
        sizes.current.open = false;
    }
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <>
      <section className="reading-tools" data-focus={focus} aria-label="阅读工具">
        <Mark id={id} kind="saved" />
        <Note id={id} title={title} />
        <Mark id={id} kind="review" />
        <details className="font-choices" ref={sizes}>
          <summary aria-label="设置字号" title="设置字号">
            Aa
          </summary>
          <div>
            {(["small", "normal", "large"] as const).map((size, i) => (
              <button
                type="button"
                key={size}
                aria-pressed={font === size}
                onClick={() => {
                  update((s) => ({ ...s, font: size }));
                  if (sizes.current) {
                    sizes.current.open = false;
                    sizes.current.querySelector("summary")?.focus({ preventScroll: true });
                  }
                }}
              >
                {["小", "中", "大"][i]}
              </button>
            ))}
          </div>
        </details>
        <button
          aria-label={focus ? "退出专注" : "专注阅读"}
          className="focus-mode"
          type="button"
          aria-pressed={focus}
          onClick={() => setFocus(!focus)}
          title={focus ? "退出专注阅读（Esc）" : "专注阅读"}
        >
          <Icon name={focus ? "exit" : "focus"} />
          <span>{focus ? "退出专注" : "专注阅读"}</span>
        </button>
      </section>
      <StorageNotice />
    </>
  );
}
export function Contents({ sections }: { sections: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(sections[0].id);
  useEffect(() => {
    const blocks = sections.map((s) => document.getElementById(s.id));
    function sync() {
      const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const block = last
        ? blocks.at(-1)
        : blocks.findLast(
            (el) => el && el.getBoundingClientRect().top <= Math.max(108, innerHeight * 0.28),
          );
      setCurrent(block?.id ?? sections[0].id);
    }
    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer.disconnect();
    };
  }, [sections]);
  return (
    <nav className="toc" aria-label="本页目录">
      <h2>本页目录</h2>
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? "location" : undefined}>
          {s.label}
        </a>
      ))}
    </nav>
  );
}
