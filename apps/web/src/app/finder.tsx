"use client";
import { nextSearches } from "@finance-visualized/knowledge/study";
import Link from "next/link";
import { type RefObject, useEffect, useRef, useState } from "react";
import { update, useStudy } from "./study/store";

export type SearchItem = {
  id: string;
  title: string;
  titleEn?: string;
  terms: string[];
  description: string;
};

function Highlight({ value, parts }: { value: string; parts: string[] }) {
  if (!parts.length) return value;
  const lower = value.toLowerCase();
  let offset = 0;
  const result = [];
  while (offset < value.length) {
    const part = parts.find((p) => lower.startsWith(p, offset));
    if (part) {
      result.push(<mark key={offset}>{value.slice(offset, offset + part.length)}</mark>);
      offset += part.length;
    } else {
      const from = offset++;
      while (offset < value.length && !parts.some((p) => lower.startsWith(p, offset))) offset++;
      result.push(value.slice(from, offset));
    }
  }
  return result;
}
function snippet(item: SearchItem, parts: string[]) {
  const find = parts.find(
    (p) => !item.title.toLowerCase().includes(p) && !item.titleEn?.toLowerCase().includes(p),
  );
  if (!find) return "";
  // 只在中文句末或换行处分段，保留小数、千位分隔符和相应单位。
  const sentence = item.description
    .match(/[^\n。！？]+[。！？]?/g)
    ?.find((line) => line.toLowerCase().includes(find));
  return sentence?.trim() ?? "";
}
export default function Finder({
  index,
  modal,
}: {
  index: SearchItem[];
  modal: RefObject<HTMLDialogElement | null>;
}) {
  const { searches } = useStudy();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const text = query.trim().toLowerCase();
  const parts = text ? [...new Set(text.split(/\s+/))].sort((a, b) => b.length - a.length) : [];
  function rank(item: SearchItem) {
    if (item.terms.includes(text)) return 3;
    if (item.terms.some((term) => term.startsWith(text))) return 2;
    return Number(item.terms.some((term) => term.includes(text)));
  }
  const results = parts.length
    ? index
        .filter((item) => parts.every((p) => item.description.toLowerCase().includes(p)))
        .sort((a, b) => rank(b) - rank(a))
    : index;
  function change(value: string) {
    setQuery(value);
    setSelected(0);
    if (modal.current) modal.current.scrollTop = 0;
  }
  useEffect(() => {
    if (modal.current?.open)
      modal.current.querySelectorAll("a")[selected]?.scrollIntoView({ block: "nearest" });
  }, [selected, modal]);
  return (
    <dialog className="finder" ref={modal} onClose={() => change("")} aria-label="搜索知识点">
      <div className="query">
        <input
          ref={input}
          type="search"
          aria-label="输入关键词"
          maxLength={80}
          placeholder="搜索中文、英文或正文"
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              e.preventDefault();
              modal.current?.close();
              return;
            }
            if (!results.length) return;
            if (e.key === "Enter") modal.current?.querySelector<HTMLAnchorElement>(".hit")?.click();
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setSelected(
                (s) => (s + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length,
              );
            }
          }}
        />
        <button type="button" onClick={() => modal.current?.close()}>
          关闭
        </button>
      </div>
      {!text && searches.length > 0 && (
        <div className="search-history">
          <div>
            最近搜索
            <button type="button" onClick={() => update((s) => ({ ...s, searches: [] }))}>
              清空
            </button>
          </div>
          {searches.map((term) => (
            <button
              type="button"
              key={term}
              onClick={() => {
                change(term);
                input.current?.focus();
              }}
            >
              {term}
            </button>
          ))}
        </div>
      )}
      <div className="match-count" aria-live="polite">
        {results.length
          ? `${results.length} 个知识点 · ${results[selected]?.title}　↑ ↓ 选择，回车打开`
          : "没有匹配的知识点。试试“票息”或“YTM”。"}
      </div>
      {results.map((item, i) => {
        const excerpt = snippet(item, parts);
        return (
          <Link
            key={item.id}
            href={`/learn/${item.id}`}
            className={i === selected ? "hit" : ""}
            onClick={() => {
              if (text) update((s) => ({ ...s, searches: nextSearches(s.searches, query) }));
              modal.current?.close();
            }}
          >
            <Highlight value={item.title} parts={parts} />
            {item.titleEn && (
              <span>
                <Highlight value={item.titleEn} parts={parts} />
              </span>
            )}
            {excerpt && (
              <div>
                <Highlight value={excerpt} parts={parts} />
              </div>
            )}
          </Link>
        );
      })}
    </dialog>
  );
}
