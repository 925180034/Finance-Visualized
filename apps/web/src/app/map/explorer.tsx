"use client";
import type { Atlas, Branch } from "@finance-visualized/knowledge/atlas";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Network from "./network";

export default function Explorer({ atlas }: { atlas: Atlas }) {
  const { nodes, tree } = atlas;
  const [id, setId] = useState("");
  const [crossOnly, setCrossOnly] = useState(false);
  const directory = useRef<HTMLDetailsElement>(null);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const current = byId.get(id) ?? byId.get("bond-pricing") ?? nodes[0];

  useEffect(() => {
    function readHash() {
      setId(window.location.hash.slice(1));
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 960px)");
    function sync() {
      if (directory.current) directory.current.open = media.matches;
    }
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const panel = directory.current;
    if (!panel?.open || !window.matchMedia("(min-width: 960px)").matches) return;
    const target = panel.querySelector<HTMLAnchorElement>(`a[href="#${current.id}"]`);
    const viewport = panel.parentElement;
    if (!target || !viewport) return;
    for (let node = target.parentElement; node && node !== panel; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
    const delta = target.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    if (delta < 46 || delta + target.offsetHeight > viewport.clientHeight)
      viewport.scrollTop += delta - viewport.clientHeight / 2;
  }, [current.id]);

  function branches(items: Branch[]) {
    return items.map(({ label, children, ids }) => (
      <details key={label} open>
        <summary>{label}</summary>
        <div>
          {branches(children)}
          {ids.map((target) => (
            <a
              href={`#${target}`}
              key={target}
              aria-current={target === current.id ? "location" : undefined}
              onClick={() => {
                if (directory.current && window.matchMedia("(max-width: 959px)").matches)
                  directory.current.open = false;
              }}
            >
              {byId.get(target)?.title}
            </a>
          ))}
        </div>
      </details>
    ));
  }
  const edges = atlas.edges.filter((edge) => !crossOnly || edge.cross);
  const groups: Record<string, string[]> = { 先学: [], 接着学: [], 相关: [] };
  for (const { from, to, kind } of edges) {
    if (from !== current.id && to !== current.id) continue;
    const incoming = to === current.id;
    const label = kind === "related" ? "相关" : incoming ? "先学" : "接着学";
    groups[label].push(incoming ? from : to);
  }
  return (
    <div className="atlas-layout">
      <nav aria-label="知识目录">
        <details className="directory" ref={directory}>
          <summary>知识目录</summary>
          {branches(tree)}
        </details>
      </nav>
      <div>
        <section className="relations" aria-label="知识关系图">
          <div className="graph-bar">
            <div className="graph-switch">
              <button type="button" aria-pressed={!crossOnly} onClick={() => setCrossOnly(false)}>
                全部关联
              </button>
              <button type="button" aria-pressed={crossOnly} onClick={() => setCrossOnly(true)}>
                仅跨专题
              </button>
            </div>
            <div className="legend">
              <span>前置知识</span>
              <span>相关知识</span>
            </div>
          </div>
          <div className="graph">
            <Network atlas={atlas} selected={current.id} edges={edges} />
            <Network atlas={atlas} selected={current.id} edges={edges} vertical />
          </div>
        </section>
        <section className="concept" aria-live="polite">
          <p>{current.path.join("　/　")}</p>
          <h2>
            {current.title} <span lang="en">{current.titleEn}</span>
          </h2>
          <p>{current.summary}</p>
          <Link href={`/learn/${current.id}`}>
            阅读讲解 <span aria-hidden="true">→</span>
          </Link>
          <div className="neighbors">
            {Object.entries(groups).map(
              ([label, targets]) =>
                targets.length > 0 && (
                  <div key={label}>
                    {label}
                    {targets.map((target) => (
                      <a key={target} href={`#${target}`}>
                        {byId.get(target)?.title}
                      </a>
                    ))}
                  </div>
                ),
            )}
            {Object.values(groups).every((group) => group.length === 0) && (
              <p>{crossOnly ? "暂无跨专题关联，可切换到全部关联。" : "暂无关联知识点。"}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
