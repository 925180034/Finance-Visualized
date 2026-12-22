import { readLibrary } from "@finance-visualized/knowledge";

const { lessons, sources, topics } = readLibrary("content", "apps/web/public/diagrams");
console.log(
  `校验通过，${Object.keys(topics).length} 个专题，${lessons.length} 个知识点，${Object.keys(sources).length} 个来源。`,
);
