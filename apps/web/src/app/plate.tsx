"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  window.addEventListener("finance-theme", notify);
  return () => window.removeEventListener("finance-theme", notify);
}
export function Plate({ id, alt, zoom }: { id: string; alt: string; zoom?: number }) {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );
  return (
    <Image
      className={zoom ? undefined : "diagram"}
      unoptimized
      width={880}
      height={300}
      style={zoom ? { width: `${zoom}%`, minWidth: 7 * zoom, height: "auto" } : undefined}
      src={`/diagrams/${dark ? "night/" : ""}${id}.svg`}
      alt={alt}
    />
  );
}
