import assert from "node:assert/strict";
import test from "node:test";
import { checkLinks, parseLesson } from "./index.ts";

const catalog = {
  start: "cash-flow",
  topics: { bonds: ["债券"] },
  sources: { book: { title: "教材", url: "https://example.org" } },
};
const markdown = `---
id: cash-flow
title: 现金流
summary: 示例
topic: bonds
sources: [{ id: book, locator: 第一章 }]
---
正文`;

const lesson = parseLesson(markdown);

test("同一来源可被多篇知识点引用，相关知识可以相互引用", () => {
  const other = { ...lesson, id: "coupon", related: [lesson.id] };
  checkLinks([{ ...lesson, related: [other.id] }, other], catalog);
});

test("无来源、空正文和越界的图解路径不可用", () => {
  assert.throws(() => parseLesson(markdown.replace(/sources:.+/, "sources: []")));
  assert.throws(() => parseLesson(markdown.replace("正文", "")));
  assert.throws(() =>
    parseLesson(
      markdown.replace("topic:", "diagram: { id: ../src, caption: 图解, alt: 图 }\ntopic:"),
    ),
  );
});

test("拒绝重复标识和悬空引用", () => {
  assert.throws(() => checkLinks([lesson], { ...catalog, start: "unknown" }), /首页/);
  assert.throws(() => checkLinks([lesson, lesson], catalog), /ID 重复/);
  assert.throws(() => checkLinks([lesson], { ...catalog, sources: {} }), /未知来源/);
  assert.throws(() => checkLinks([lesson], { ...catalog, topics: {} }), /未知专题/);
  for (const id of ["missing", lesson.id]) {
    assert.throws(() => checkLinks([{ ...lesson, related: [id] }], catalog), /关联无效/);
  }
});
