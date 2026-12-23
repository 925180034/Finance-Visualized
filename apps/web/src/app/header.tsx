"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ThemeSwitch from "./theme-switch";

type Entry = { id: string; title: string; titleEn?: string; terms: string[]; keywords: string };

export default function Header({ index }: { index: Entry[] }) {
  const path = usePathname();
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const inputText = query.trim().toLowerCase();
  function rank(item: Entry) {
    if (!inputText) return 0;
    if (item.terms.includes(inputText)) return 3;
    if (item.terms.some((term) => term.startsWith(inputText))) return 2;
    return Number(item.terms.some((term) => term.includes(inputText)));
  }
  const matches = index
    .filter((item) => inputText.split(/\s+/).every((part) => item.keywords.includes(part)))
    .sort((a, b) => rank(b) - rank(a));

  const search = useCallback(() => {
    if (!modal.current?.open) modal.current?.showModal();
    input.current?.focus();
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [search]);
  return (
    <>
      <header className="mast">
        <div className="bar">
          <Link onClick={() => setMenu(false)} className="brand" href="/">
            <Image src="/icon.svg" width={35} height={35} unoptimized alt="" />
            图解金融
          </Link>
          <nav aria-label="主导航" id="navigation" data-open={menu}>
            {[
              ["/", "首页"],
              ["/map", "知识全景"],
              ["/#paths", "专题学习"],
              ["/gallery", "图解图库"],
              ["/lab", "金融实验室"],
            ].map(([url, name]) => (
              <Link
                key={url}
                onClick={() => setMenu(false)}
                href={url}
                aria-current={
                  path === url || path.startsWith(`${url}/`)
                    ? "page"
                    : path.startsWith("/learn/") && url === "/#paths"
                      ? "location"
                      : undefined
                }
              >
                {name}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="search"
            onClick={() => {
              setMenu(false);
              search();
            }}
            aria-label="搜索知识点"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <span>搜索知识点</span>
            <kbd>Ctrl K</kbd>
          </button>
          <ThemeSwitch />
          <button
            type="button"
            className="menu"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label="导航菜单"
            onClick={() => setMenu(!menu)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={menu ? "M5 5L19 19M19 5L5 19" : "M2 5h20M2 12h20M2 19h20"} />
            </svg>
          </button>
        </div>
      </header>
      <dialog className="finder" ref={modal} onClose={() => setQuery("")} aria-label="搜索知识点">
        <div className="query">
          <input
            type="search"
            ref={input}
            aria-label="输入关键词"
            placeholder="搜索中文、英文或正文"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing)
                modal.current?.querySelector<HTMLAnchorElement>("a")?.click();
            }}
          />
          <button type="button" onClick={() => modal.current?.close()}>
            关闭
          </button>
        </div>
        <div aria-live="polite">
          {matches.length === 0 && <p>没有匹配的知识点。试试“票息”或“YTM”。</p>}
          {matches.map((item) => (
            <Link key={item.id} href={`/learn/${item.id}`} onClick={() => modal.current?.close()}>
              {item.title}
              <span>{item.titleEn}</span>
            </Link>
          ))}
        </div>
      </dialog>
    </>
  );
}
