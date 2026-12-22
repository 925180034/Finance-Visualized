import type { Lesson } from "./index.ts";

// 只沿前置关系递推。普通关联适合提示复核，继续递推会误报整个连通分量。
export function findImpact(lessons: Lesson[], id: string) {
  const reasons = new Map<string, Set<string>>();
  function mark(key: string, reason: string) {
    const list = reasons.get(key) ?? new Set<string>();
    list.add(reason);
    reasons.set(key, list);
  }
  const next = new Map<string, string[]>();
  for (const lesson of lessons) {
    if (lesson.id === id) mark(lesson.id, "知识点");
    for (const source of lesson.sources)
      if (source.id === id) mark(lesson.id, `引用 ${source.locator}`);
    for (const parent of lesson.prerequisites) {
      const ids = next.get(parent) ?? [];
      ids.push(lesson.id);
      next.set(parent, ids);
    }
  }
  const affected = new Set(reasons.keys());
  for (const key of affected) {
    for (const child of next.get(key) ?? []) {
      mark(child, `前置 ${key}`);
      affected.add(child);
    }
  }
  const diagrams = new Set(
    lessons.filter((lesson) => affected.has(lesson.id)).map((lesson) => lesson.diagram?.id),
  );
  for (const lesson of lessons) {
    if (lesson.diagram && diagrams.has(lesson.diagram.id) && !affected.has(lesson.id))
      mark(lesson.id, "共用图解");
    for (const other of lesson.related) {
      if (affected.has(lesson.id) && !affected.has(other)) mark(other, `关联 ${lesson.id}`);
      if (affected.has(other) && !affected.has(lesson.id)) mark(lesson.id, `关联 ${other}`);
    }
  }
  return lessons
    .filter((lesson) => reasons.has(lesson.id))
    .map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      diagram: lesson.diagram?.id,
      reasons: [...(reasons.get(lesson.id) ?? [])],
      reviewOnly: !affected.has(lesson.id),
    }));
}
