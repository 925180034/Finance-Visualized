import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  catalogSchema,
  checkLinks,
  checkPublication,
  parseLesson,
} from "@finance-visualized/knowledge";
import { buildAtlas } from "@finance-visualized/knowledge/atlas";
import { parse, stringify } from "yaml";
import { graphicSchema, graphicTemplate } from "../packages/knowledge/graphic.ts";
import { checkSvg, renderSvg } from "./svg.ts";

const [action, ...ids] = process.argv.slice(2);
const read = (path: string) => readFileSync(path, "utf8");
const rawCatalog = read("content/catalog.json");
const catalog = catalogSchema.parse(JSON.parse(rawCatalog));
const lessons = readdirSync("content", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".md"))
  .map((f) => parseLesson(read(`content/${f}`)));
const colors = parse(read("DESIGN.md").split("---")[1]).colors;
const symbols = Object.fromEntries(
  readdirSync("design-system/symbols")
    .filter((f) => f.endsWith(".svg"))
    .map((f) => [f.slice(0, -4), read(`design-system/symbols/${f}`)]),
);
const draftDir = "drafts";
if (!ids.length || !["init", "review", "publish"].includes(action))
  throw new Error("用法：npm run author -- init|review|publish <id> [其他 id]");
if (new Set(ids).size !== ids.length || ids.some((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)))
  throw new Error("请使用不重复的英文短横线 ID");
mkdirSync(draftDir, { recursive: true });
function init(id: string) {
  const path = `${draftDir}/${id}`;
  const entry = {
    lesson: {
      id,
      title: "",
      titleEn: "",
      summary: "",
      level: "入门",
      aliases: [],
      topic: "",
      sources: [{ id: "", locator: "" }],
      prerequisites: [],
      related: [],
      exercise: { question: "", answer: "" },
      review: {
        status: "草稿",
        date: new Date().toISOString().slice(0, 10),
        version: 1,
        method: "AI 辅助核对",
        timeSensitive: false,
        note: "",
      },
      diagram: { id, caption: "", alt: "" },
      body: "",
    },
    graphic: {
      type: "flow",
      caption: "",
      alt: "",
      items: Array.from({ length: 3 }, () => ({ symbol: "wallet", label: "", value: "" })),
    },
  };
  if (lessons.some((l) => l.id === id)) throw new Error("该 ID 已发布，请更新原文");
  writeFileSync(`${path}.json`, JSON.stringify(entry, null, 2), { flag: "wx" });
  writeFileSync(
    `${path}.prompt.md`,
    `使用项目金融 Skills 创作 ${id}。先核查来源和教材使用范围，查重后在 ${path}.json 填写原创中文讲解。正文至少两个二级问题标题、有条件的例题和边界说明。写一道不同数字或反例的自测题。图题与替代文字须在两处一致。复算、核对原文后写入 review.note，标记“待复核”。用 npm run author -- review ${id} 预览，检查图文和影响，依据证据纠错后将状态改成“已复核”并再次 review。只有明确要求发布才执行 publish。\n专题 ${Object.keys(catalog.topics).join("、")}\n已登记来源 ${Object.keys(catalog.sources).join("、")}\n知识点 ${lessons.map((l) => `${l.id} ${l.title}`).join("、")}\n图形规范见 design-system/README.md。`,
  );
}
function prepare(id: string) {
  const path = `${draftDir}/${id}`;
  const draft = JSON.parse(read(`${path}.json`));
  const { body, ...meta } = draft.lesson;
  if (typeof body !== "string" || !body.trim()) throw new Error(`${id} 缺少正文`);
  const md = `---\n${stringify(meta, { lineWidth: 0 })}---\n\n${body.trim()}\n`;
  const lesson = parseLesson(md);
  const spec = graphicSchema.parse(draft.graphic);
  if (
    lesson.id !== id ||
    lesson.diagram?.id !== id ||
    lesson.diagram.caption !== spec.caption ||
    lesson.diagram.alt !== spec.alt
  )
    throw new Error(`${id} 标识、图题或替代文字不一致`);
  if (
    !lesson.review ||
    !lesson.exercise ||
    !lesson.level ||
    (body.match(/^## .+/gm)?.length ?? 0) < 2 ||
    !body.startsWith("## ")
  )
    throw new Error(`${id} 缺少复核信息、难度、自测或完整小节`);
  const svg = renderSvg(graphicTemplate(spec), colors, symbols);
  checkSvg(svg);
  const source = `design-system/templates/${id}.json`;
  if (
    existsSync(source) ||
    existsSync(`design-system/templates/${id}.svg`) ||
    existsSync(`apps/web/public/diagrams/${id}.svg`)
  )
    throw new Error("图解已存在，请更换 ID 或更新原稿");
  const review = JSON.stringify([
    md,
    svg,
    spec,
    lesson.sources.map((s) => catalog.sources[s.id]),
    catalog.topics[lesson.topic],
  ]);
  if (action === "publish") {
    checkPublication(lesson);
    if (!existsSync(`${path}.review`) || read(`${path}.review`) !== review)
      throw new Error(`${id} 内容或来源有变化，请重新 review`);
  }
  return { lesson, md, path, spec, svg, review, source };
}
if (action === "init") {
  for (const id of ids) init(id);
} else {
  const batch = ids.map(prepare);
  const all = lessons.concat(batch.map((b) => b.lesson));
  checkLinks(all, catalog);
  buildAtlas(all, catalog.topics);
  for (const { lesson, md, path, spec, svg, review, source } of batch) {
    if (action === "review") {
      writeFileSync(`${path}.md`, md);
      writeFileSync(`${path}.svg`, svg);
      writeFileSync(`${path}.review`, review);
      console.log(
        lesson.title,
        lesson.review?.status,
        lesson.sources.map((s) => `${catalog.sources[s.id].url} ${s.locator}`).join("、"),
      );
    } else {
      const dir = `content/${lesson.topic}`;
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}/${lesson.id}.md`, md, { flag: "wx" });
      writeFileSync(source, `${JSON.stringify(spec, null, 2)}\n`, { flag: "wx" });
      writeFileSync(`apps/web/public/diagrams/${lesson.id}.svg`, svg, { flag: "wx" });
    }
  }
}
console.log(action, ids.length);
