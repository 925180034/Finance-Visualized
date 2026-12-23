import { existsSync, readFileSync } from "node:fs";
import { readLibrary } from "@finance-visualized/knowledge";
import { models } from "@finance-visualized/knowledge/models";
import { graphicSchema } from "../packages/knowledge/graphic.ts";

const { lessons, topics, paths, sources, atlas, questions } = readLibrary(
  "content",
  "apps/web/public/diagrams",
);
for (const item of lessons) {
  const path = `design-system/templates/${item.diagram?.id}.json`;
  if (existsSync(path)) {
    const spec = graphicSchema.parse(JSON.parse(readFileSync(path, "utf8")));
    if (spec.alt !== item.diagram?.alt || spec.caption !== item.diagram?.caption)
      throw new Error(`${item.id} 图题或替代文字与模板不一致`);
  }
  if (item.review?.timeSensitive)
    console.log(`需跟踪时效：${item.title}，上次核对 ${item.review.date}`);
}
for (const tool of Object.values(models)) {
  if (!lessons.some((l) => l.id === tool.lesson)) throw new Error(`${tool.title} 缺少关联讲解`);
}
const domains = new Set(Object.values(topics).map((path) => path[0]));
console.log(`练习覆盖 ${paths.length} 章，已检查 ${questions.length} 道单选题。`);
const liveTopics = new Set(lessons.map((l) => l.topic));
console.log(
  `规划 ${domains.size} 个领域、${Object.keys(topics).length} 个专题。已收录 ${atlas.domains.length} 个领域、${liveTopics.size} 个专题、${paths.length} 条路径、${lessons.length} 个知识点、${atlas.edges.length} 条关系、${Object.keys(sources).length} 个来源。`,
);
