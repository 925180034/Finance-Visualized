"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Finder, { type SearchItem } from "./finder";
import { Icon } from "./study/icons";
import ThemeSwitch from "./theme-switch";

export default function Header({ index }: { index: SearchItem[] }) {
  const path = usePathname();
  const [topics, setTopics] = useState(false);
  useEffect(() => {
    if (path !== "/") {
      setTopics(false);
      return;
    }
    function sync() {
      const section = document.getElementById("paths")?.getBoundingClientRect();
      setTopics(!!section && section.top <= 90 && section.bottom > 90);
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [path]);
  const modal = useRef<HTMLDialogElement>(null);
  const search = useCallback(() => {
    if (!modal.current?.open) modal.current?.showModal();
    modal.current?.querySelector("input")?.focus();
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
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
          <nav aria-label="主导航" id="navigation">
            {(
              [
                ["/", "首页", "首页", "home"],
                ["/map", "知识全景", "全景", "map"],
                ["/#paths", "专题学习", "专题", "book"],
                ["/gallery", "图解图库", "图库", "picture"],
                ["/lab", "金融实验室", "实验室", "lab"],
                ["/practice", "练习与错题", "练习", "practice"],
                ["/study", "我的学习", "我的", "user"],
              ] as const
            ).map(([url, name, short, icon]) => (
              <Link
                key={url}
                aria-label={name}
                href={url}
                aria-current={
                  (path === url && !topics) || path.startsWith(`${url}/`)
                    ? "page"
                    : (topics || path.startsWith("/learn/")) && url === "/#paths"
                      ? "location"
                      : undefined
                }
              >
                <Icon name={icon} />
                <span>{name}</span>
                <span>{short}</span>
              </Link>
            ))}
          </nav>
          <button type="button" className="search" onClick={search} aria-label="搜索知识点">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <span>搜索知识点</span>
            <kbd>Ctrl K</kbd>
          </button>
          <ThemeSwitch />
        </div>
      </header>
      <Finder index={index} modal={modal} />
    </>
  );
}
