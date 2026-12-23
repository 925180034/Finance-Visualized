"use client";

import { useRef, useState } from "react";
import { guides } from "./diagram-guide";
import { Plate } from "./plate";
import { Mark } from "./study/controls";
import { Icon } from "./study/icons";

type Diagram = { id: string; caption: string; alt: string };

export function Figure({ diagram, lesson }: { diagram: Diagram; lesson: string }) {
  const [zoom, setZoom] = useState(100);
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const spots = guides[diagram.id] ?? [];
  const active = hover ?? picked;
  const ref = useRef<HTMLDialogElement>(null);
  const src = `/diagrams/${diagram.id}.svg`;
  function show() {
    setZoom(100);
    setPicked(null);
    ref.current?.showModal();
  }
  return (
    <figure>
      <div className="plate">
        <div className="spot-area">
          <button
            type="button"
            className="enlarge"
            aria-label={`放大查看${diagram.caption}`}
            onClick={show}
          >
            <Plate id={diagram.id} alt={diagram.alt} />
          </button>
          {spots.map(({ x, y, w, h, text }, i) => (
            <button
              type="button"
              key={text}
              className="hotspot"
              aria-label={`图解第 ${i + 1} 处，${text}`}
              aria-pressed={picked === i}
              style={{
                left: `${(100 * x) / 880}%`,
                top: `${y / 3}%`,
                width: `${(100 * w) / 880}%`,
                height: `${h / 3}%`,
              }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) setHover(i);
              }}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setHover(null);
                  setPicked(null);
                }
              }}
              onClick={() => {
                setHover(null);
                setPicked(picked === i ? null : i);
              }}
              data-active={active === i}
            />
          ))}
        </div>
        {active !== null && (
          <div className="diagram-tip" data-pinned={picked !== null} aria-live="polite">
            <b>
              {active + 1} / {spots.length}
            </b>
            {spots[active].text}
            <button
              type="button"
              aria-label="收起讲解"
              onClick={() => {
                setHover(null);
                setPicked(null);
              }}
            >
              <Icon name="close" />
            </button>
          </div>
        )}
      </div>
      <figcaption>
        <span>{diagram.caption}</span>
        {spots.length > 0 && (
          <button
            className="guide-toggle"
            type="button"
            onClick={() => {
              setHover(null);
              setPicked(picked === null ? 0 : (picked + 1) % spots.length);
            }}
          >
            {picked === null ? "逐步读图" : picked === spots.length - 1 ? "从头读图" : "下一处"}{" "}
            <Icon name="arrow" />
          </button>
        )}
        <div className="actions">
          <Mark id={lesson} kind="chart" />
          <button type="button" className="zoom-trigger" onClick={show}>
            <Icon name="zoom" />
            放大
          </button>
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
          <Plate id={diagram.id} alt={diagram.alt} zoom={zoom} />
        </div>
      </dialog>
    </figure>
  );
}
