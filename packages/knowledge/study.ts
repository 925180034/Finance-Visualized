import * as z from "zod/mini";

const key = z.string().check(z.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/));
const mark = z.optional(z.boolean());
const record = z.object({
  saved: mark,
  chart: mark,
  done: mark,
  review: mark,
  note: z.optional(z.string()),
  edited: z.optional(z.number()),
  read: z.optional(z.number()),
  path: z.optional(key),
  position: z.optional(z.number().check(z.gte(0), z.lte(1))),
});
export type Entry = z.infer<typeof record>;
const natural = z.number().check(z.int(), z.gte(0));
const choice = natural.check(z.lte(2));
const attempt = z.object({ choice, total: natural, misses: natural, at: natural });
const round = z
  .object({
    ids: z.array(key),
    answers: z.array(choice),
    index: natural,
  })
  .check(
    z.refine(
      ({ ids, answers, index }) =>
        ids.length > 0 &&
        new Set(ids).size === ids.length &&
        index <= answers.length &&
        answers.length <= ids.length &&
        answers.length <= index + 1,
    ),
  );
export type Round = z.infer<typeof round>;
const schema = z.object({
  attempts: z.optional(z.record(key, attempt)),
  rounds: z.optional(z.record(key, round)),
  entries: z.record(key, record),
  days: z.record(z.iso.date(), z.array(key)),
  searches: z.array(z.string()),
  font: z.enum(["small", "normal", "large"]),
});
export type Study = z.infer<typeof schema>;
export const empty: Study = { entries: {}, days: {}, searches: [], font: "normal" };

// 旧版或损坏的数据留给用户处理，不能在打开一篇文章时静默覆盖。
export function parseStudy(raw: string | null): Study {
  return raw === null ? empty : schema.parse(JSON.parse(raw));
}

export function dayKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function visit(state: Study, id: string, path: string | undefined, now: Date): Study {
  const day = dayKey(now);
  const ids = [id, ...(state.days[day] ?? []).filter((item) => item !== id)];
  return {
    ...state,
    days: { ...state.days, [day]: ids },
    entries: { ...state.entries, [id]: { ...state.entries[id], path, read: now.getTime() } },
  };
}
export function nextSearches(previous: string[], term: string) {
  const query = term.trim();
  if (!query) return previous;
  return [query, ...previous.filter((s) => s.toLowerCase() !== query.toLowerCase())].slice(0, 6);
}

export type Route = { id: string; title: string; ids: string[] };
export function lessonUrl(id: string, path?: string) {
  return `/learn/${id}${path ? `?path=${path}` : ""}`;
}
export function lastLesson(state: Study, ids: string[]) {
  return ids
    .filter((id) => state.entries[id]?.read)
    .sort((a, b) => (state.entries[b].read ?? 0) - (state.entries[a].read ?? 0))[0];
}

// 按本地自然日计数，跨时区及夏令时切换时不按 24 小时减法倒推。
export function calendar(today: Date, weeks = 16) {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  monday.setDate(monday.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7);
  return Array.from({ length: 7 * weeks }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return dayKey(date);
  });
}
