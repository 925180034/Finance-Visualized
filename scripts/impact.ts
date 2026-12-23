import { existsSync } from "node:fs";
import { readLibrary } from "@finance-visualized/knowledge";
import { findImpact } from "../packages/knowledge/impact.ts";

const id = process.argv[2];
if (!id) {
  console.error("用法：npm run impact -- <知识点或来源 ID>");
  process.exitCode = 1;
} else {
  const { lessons, sources } = readLibrary("content", "apps/web/public/diagrams");
  const matches = findImpact(lessons, id);
  if (!matches.length) {
    if (Object.hasOwn(sources, id)) console.log("该来源暂无引用。");
    else {
      console.error(`未知知识点或来源 ${id}`);
      process.exitCode = 1;
    }
  }
  for (const entry of matches) {
    const template = entry.diagram
      ? `design-system/templates/${entry.diagram}.${existsSync(`design-system/templates/${entry.diagram}.json`) ? "json" : "svg"}`
      : "无图解";
    console.log(
      `[${entry.reviewOnly ? "建议对照" : "核查"}] ${entry.title} /learn/${entry.id}  ${entry.reasons.join("、")}  ${template}`,
    );
  }
}
