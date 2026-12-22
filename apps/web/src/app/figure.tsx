"use client";
import Image from "next/image";
import { useRef, useState } from "react";

type Diagram = { id: string; caption: string; alt: string };

export function Figure({ diagram }: { diagram: Diagram }) {
  const [zoom, setZoom] = useState(100);
  const ref = useRef<HTMLDialogElement>(null);
  const src = `/diagrams/${diagram.id}.svg`;
  function show() {
    setZoom(100);
    ref.current?.showModal();
  }
  return (
    <figure>
      <button
        type="button"
        className="enlarge"
        aria-label={`放大查看${diagram.caption}`}
        onClick={show}
      >
        <Image
          className="diagram"
          unoptimized
          width={880}
          height={300}
          src={src}
          alt={diagram.alt}
        />
      </button>
      <figcaption>
        <span>{diagram.caption}</span>
        <div className="actions">
          <a href={src} target="_blank" rel="noreferrer">
            查看原图
          </a>
          <a href={src} download>
            下载 SVG
          </a>
        </div>
      </figcaption>
      <dialog ref={ref} className="viewer" aria-label={diagram.caption}>
        <div className="tools">
          <button type="button" disabled={zoom === 50} onClick={() => setZoom(zoom - 25)}>
            缩小
          </button>
          <button type="button" aria-label="恢复原始比例" onClick={() => setZoom(100)}>
            {zoom}%
          </button>
          <button type="button" disabled={zoom === 250} onClick={() => setZoom(zoom + 25)}>
            放大
          </button>
          <button type="button" onClick={() => ref.current?.close()}>
            关闭
          </button>
        </div>
        <div className="canvas">
          <Image
            unoptimized
            width={880}
            height={300}
            style={{ width: `${zoom}%`, minWidth: 7 * zoom, height: "auto" }}
            src={src}
            alt={diagram.alt}
          />
        </div>
      </dialog>
    </figure>
  );
}
