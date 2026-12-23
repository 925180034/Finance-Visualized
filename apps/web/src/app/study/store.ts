"use client";
import { type Entry, empty, parseStudy, type Study } from "@finance-visualized/knowledge/study";
import { useSyncExternalStore } from "react";

const key = "finance-study-v1";
const subscribers = new Set<() => void>();
let cached: Study | undefined;
let temporary = false;
let lastRaw: string | null = null;
function load() {
  if (!temporary) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== lastRaw || !cached) {
        cached = parseStudy(raw);
        lastRaw = raw;
      }
    } catch {
      temporary = true;
    }
  }
  cached ??= empty;
  return cached;
}
function notify() {
  for (const listener of subscribers) listener();
}
function onStorage(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    load();
    notify();
  }
}
function subscribe(listener: () => void) {
  if (!subscribers.size) window.addEventListener("storage", onStorage);
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
    if (!subscribers.size) window.removeEventListener("storage", onStorage);
  };
}
export function useStudy() {
  return useSyncExternalStore(
    subscribe,
    () => cached ?? load(),
    () => empty,
  );
}
export function useTemporary() {
  return useSyncExternalStore(
    subscribe,
    () => temporary,
    () => false,
  );
}
export function update(change: (state: Study) => Study) {
  const next = change(load());
  if (next === cached) return;
  cached = next;
  if (!temporary) {
    try {
      const raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
      lastRaw = raw;
    } catch {
      temporary = true;
    }
  }
  notify();
}
export function edit(id: string, changes: Partial<Entry>) {
  update((state) => ({
    ...state,
    entries: { ...state.entries, [id]: { ...state.entries[id], ...changes } },
  }));
}
export function toggle(id: string, field: "saved" | "chart" | "review" | "done") {
  edit(id, { [field]: !load().entries[id]?.[field] });
}
export function position(id: string) {
  return load().entries[id]?.position ?? 0;
}
