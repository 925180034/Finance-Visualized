import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { buildAtlas } from "./atlas.ts";

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const catalogSchema = z.strictObject({
  start: id,
  paths: z
    .array(z.strictObject({ id, title: text, summary: text, ids: z.array(id).min(1) }))
    .optional(),
  topics: z.record(id, z.array(text).min(1)),
  sources: z.record(id, z.strictObject({ title: text, url: z.url({ protocol: /^https?$/ }) })),
});

export const metadata = z.strictObject({
  id,
  title: text,
  titleEn: text.optional(),
  summary: text,
  topic: id,
  aliases: z.array(text).optional(),
  level: z.enum(["入门", "进阶"]).optional(),
  review: z
    .strictObject({
      status: z.enum(["草稿", "待复核", "已复核"]),
      date: z.iso.date(),
      version: z.number().int().positive(),
      timeSensitive: z.boolean(),
      method: z.enum(["AI 辅助核对", "人工复核"]),
      note: text,
    })
    .optional(),
  exercise: z.strictObject({ question: text, answer: text }).optional(),
  lab: z.enum(["compound", "discount", "bond", "loan", "inflation"]).optional(),
  order: z.number().int().positive().optional(),
  diagram: z.strictObject({ id, caption: text, alt: text }).optional(),
  sources: z.array(z.strictObject({ id, locator: text })).min(1),
  prerequisites: z.array(id).default([]),
  related: z.array(id).default([]),
});

export function parseLesson(markdown: string) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(markdown.replaceAll("\r\n", "\n"));
  if (!match) throw new Error("缺少 YAML 头信息");
  return { ...metadata.parse(parse(match[1])), body: text.parse(match[2]) };
}

export type Lesson = ReturnType<typeof parseLesson>;

const selection = z.strictObject({
  context: text.optional(),
  choices: z.tuple([text, text, text]).refine((a) => new Set(a).size === 3, "选项不能重复"),
  correct: z.number().int().min(0).max(2),
});

export function makeQuestions(lessons: Lesson[], bank: unknown) {
  const entries = z.record(id, selection).parse(bank);
  return Object.entries(entries).map(([id, item]) => {
    const lesson = lessons.find((l) => l.id === id);
    if (!lesson?.exercise) throw new Error(`练习缺少对应自测：${id}`);
    return { id, title: lesson.title, ...lesson.exercise, ...item };
  });
}
export type Question = ReturnType<typeof makeQuestions>[number];

export function checkLinks(lessons: Lesson[], catalog: z.infer<typeof catalogSchema>) {
  if (!lessons.length) throw new Error("没有可展示的知识点");
  const ids = new Set<string>();
  const names = new Map<string, string>();
  for (const lesson of lessons) {
    if (ids.has(lesson.id)) throw new Error(`知识点 ID 重复：${lesson.id}`);
    ids.add(lesson.id);
    for (const name of [lesson.title, lesson.titleEn, ...(lesson.aliases ?? [])]) {
      if (!name) continue;
      const key = name
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\s.·-]+/g, "");
      const existing = names.get(key);
      if (existing && existing !== lesson.id)
        throw new Error(`知识名称重复：${name}（${existing}、${lesson.id}）`);
      names.set(key, lesson.id);
    }
  }
  const paths = new Set<string>();
  for (const path of catalog.paths ?? []) {
    if (paths.has(path.id) || new Set(path.ids).size !== path.ids.length)
      throw new Error(`路径或课节重复：${path.id}`);
    paths.add(path.id);
    for (const item of path.ids)
      if (!ids.has(item)) throw new Error(`${path.id} 引用了未知课程 ${item}`);
  }
  if (!ids.has(catalog.start)) throw new Error(`首页知识点不存在：${catalog.start}`);
  for (const lesson of lessons) {
    const { id, topic, sources, related } = lesson;
    if (!Object.hasOwn(catalog.topics, topic)) throw new Error(`${id} 引用了未知专题 ${topic}`);
    for (const source of sources) {
      if (!Object.hasOwn(catalog.sources, source.id)) {
        throw new Error(`${id} 引用了未知来源 ${source.id}`);
      }
    }
    if (new Set(lesson.prerequisites).size !== lesson.prerequisites.length)
      throw new Error(`${id} 重复声明前置知识`);
    for (const target of related) {
      if (!ids.has(target) || target === id) throw new Error(`${id} 的关联无效：${target}`);
    }
    if (new Set(related).size !== related.length) throw new Error(`${id} 存在重复关联`);
  }
}

export function checkPublication(lesson: Lesson) {
  if (
    lesson.review?.status !== "已复核" ||
    lesson.review.date > new Date().toISOString().slice(0, 10)
  )
    throw new Error(`${lesson.id} 缺少有效复核记录`);
  if (!lesson.level || !lesson.diagram || !lesson.exercise || !/^## /m.test(lesson.body))
    throw new Error(`${lesson.id} 缺少难度、图解、自测或小节`);
}

export function readLibrary(contentDir: string, diagramDir: string) {
  const catalog = catalogSchema.parse(
    JSON.parse(readFileSync(join(contentDir, "catalog.json"), "utf8")),
  );
  const lessons = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      try {
        const lesson = parseLesson(readFileSync(join(contentDir, file), "utf8"));
        checkPublication(lesson);
        if (lesson.diagram) {
          const path = join(diagramDir, `${lesson.diagram.id}.svg`);
          const info = statSync(path, { throwIfNoEntry: false });
          if (!info?.isFile() || info.size === 0) throw new Error(`图解缺失或为空：${path}`);
        }
        return lesson;
      } catch (error) {
        throw new Error(`${file}：${error}`, { cause: error });
      }
    });
  checkLinks(lessons, catalog);
  const questions = makeQuestions(
    lessons,
    JSON.parse(readFileSync(join(contentDir, "practice.json"), "utf8")),
  );
  for (const path of catalog.paths ?? []) {
    if (path.id === "mistakes" || path.ids.some((id) => !questions.some((q) => q.id === id)))
      throw new Error(`请核对章节 ID 和练习覆盖范围：${path.id}`);
  }
  lessons.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
  return {
    ...catalog,
    paths: catalog.paths ?? [],
    questions,
    lessons,
    atlas: buildAtlas(lessons, catalog.topics),
  };
}
