import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { buildAtlas } from "./atlas.ts";

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const catalogSchema = z.strictObject({
  start: id,
  topics: z.record(id, z.array(text).min(1)),
  sources: z.record(id, z.strictObject({ title: text, url: z.url({ protocol: /^https?$/ }) })),
});

const metadata = z.strictObject({
  id,
  title: text,
  titleEn: text.optional(),
  summary: text,
  topic: id,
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

export function checkLinks(lessons: Lesson[], catalog: z.infer<typeof catalogSchema>) {
  if (!lessons.length) throw new Error("没有可展示的知识点");
  const ids = new Set<string>();
  for (const lesson of lessons) {
    if (ids.has(lesson.id)) throw new Error(`知识点 ID 重复：${lesson.id}`);
    ids.add(lesson.id);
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
  lessons.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
  return { ...catalog, lessons, atlas: buildAtlas(lessons, catalog.topics) };
}
