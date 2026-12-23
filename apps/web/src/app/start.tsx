"use client";
import { lastLesson, lessonUrl } from "@finance-visualized/knowledge/study";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { pathIcons as icons } from "./path-icons";
import { Icon } from "./study/icons";
import { useStudy } from "./study/store";

export function Resume({ lessons }: { lessons: { id: string; title: string }[] }) {
  const data = useStudy();
  const id = lastLesson(
    data,
    lessons.map((l) => l.id),
  );
  if (!id) return null;
  return (
    <div className="resume">
      <Link href={lessonUrl(id, data.entries[id].path)}>
        <Icon name="book" />
        继续学习 <b>{lessons.find((l) => l.id === id)?.title}</b>
        <Icon name="arrow" />
      </Link>
      <Link href="/study">我的学习</Link>
    </div>
  );
}

type Path = { id: string; title: string; summary: string; items: { id: string; title?: string }[] };

export function StartSearch() {
  return (
    <button
      className="start-search"
      type="button"
      onClick={() => document.querySelector<HTMLButtonElement>(".mast .search")?.click()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="7.5" />
        <path d="m16 16 5 5" />
      </svg>
      <span>搜索金融概念、公式或术语</span>
      <kbd>Ctrl K</kbd>
    </button>
  );
}
export function PathPicker({ paths }: { paths: Path[] }) {
  const { entries } = useStudy();
  const [index, setIndex] = useState(0);
  const path = paths[index];
  if (!path) return null;
  const url = (id: string) => `/learn/${id}?path=${path.id}`;
  return (
    <>
      <div className="path-picker">
        {paths.map(({ id, title }, i) => (
          <button
            type="button"
            key={id}
            aria-pressed={i === index}
            aria-controls="chosen-path"
            onClick={() => setIndex(i)}
          >
            <Image
              src={`/symbols/${icons[id] ?? "book"}.svg`}
              alt=""
              loading="eager"
              width={54}
              height={54}
              unoptimized
            />
            {title}
          </button>
        ))}
      </div>
      <div className="chosen" id="chosen-path" aria-live="polite">
        <div>
          <p>{path.summary}</p>
          <ol>
            {path.items.map(({ id, title }) => (
              <li key={id}>
                <Link href={url(id)}>{title}</Link>
                {entries[id]?.done && (
                  <span className="learned" role="img" aria-label="已学完">
                    <Icon name="check" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
        <div className="path-actions">
          <Link className="begin" href={url(path.items[0].id)}>
            开始学习 <span aria-hidden="true">→</span>
          </Link>
          <Link href={`/practice/${path.id}`}>
            章节测试 <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </>
  );
}
