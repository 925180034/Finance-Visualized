"use client";
import Link from "next/link";
import { useState } from "react";
import { Figure } from "../figure";
import { StorageNotice } from "../study/controls";

type Props = {
  items: { id: string; title: string; diagram: { caption: string; id: string; alt: string } }[];
  paths: { id: string; title: string; ids: string[] }[];
};
export default function Collection({ items, paths }: Props) {
  const [selected, setSelected] = useState("");
  const path = paths.find((p) => p.id === selected);
  const visible = path ? path.ids.flatMap((id) => items.filter((item) => item.id === id)) : items;
  return (
    <>
      <div className="gallery-filter">
        {[{ id: "", title: "全部" }, ...paths].map(({ id, title }) => (
          <button
            type="button"
            aria-pressed={id === selected}
            key={id}
            onClick={() => setSelected(id)}
          >
            {title}
          </button>
        ))}
        <span aria-live="polite">共 {visible.length} 张</span>
      </div>
      <StorageNotice />
      <div className="plates">
        {visible.map(({ id, title, diagram }) => (
          <section key={id}>
            <div className="heading">
              <h2>{title}</h2>
              <Link href={`/learn/${id}${selected ? `?path=${selected}` : ""}`}>阅读讲解 →</Link>
            </div>
            <Figure diagram={diagram} lesson={id} />
          </section>
        ))}
      </div>
    </>
  );
}
