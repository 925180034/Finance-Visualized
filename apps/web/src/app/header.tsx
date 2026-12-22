"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type Entry = { id: string; title: string; titleEn?: string; keywords: string };

export default function Header({ index }: { index: Entry[] }) {
  const path = usePathname();
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const matches = index.filter((item) => item.keywords.includes(query.trim().toLowerCase()));
  const search = useCallback(() => {
    modal.current?.showModal();
    input.current?.focus();
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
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
          <Link className="brand" href="/">
            <Image src="/icon.svg" width={35} height={35} unoptimized alt="" />
            图解金融
          </Link>
          <nav aria-label="主导航">
            <Link href="/" aria-current={path === "/" ? "page" : undefined}>
              首页
            </Link>
            <Link
              href="/#lessons"
              aria-current={path.startsWith("/learn/") ? "location" : undefined}
            >
              学习路径
            </Link>
            <Link href="/map" aria-current={path === "/map" ? "page" : undefined}>
              知识全景
            </Link>
            <Link href="/gallery" aria-current={path === "/gallery" ? "page" : undefined}>
              图解图库
            </Link>
          </nav>
          <button type="button" className="search" onClick={search} aria-label="搜索知识点">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <span>搜索知识点</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a
            className="repo"
            href="https://github.com/925180034/Finance-Visualized"
            aria-label="打开 GitHub 仓库"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 18 18 6M6 6h12v12" />
            </svg>
          </a>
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
