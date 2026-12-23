import assert from "node:assert/strict";
import test from "node:test";
import { buildAtlas } from "./atlas.ts";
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
  const other = { ...lesson, id: "coupon", title: "票息", related: [lesson.id] };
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

test("跨领域关联去重，树状目录保留任意深度，前置知识决定列序", () => {
  const first = { ...lesson, related: ["pv"] };
  const second = { ...lesson, id: "pv", topic: "valuation", related: [lesson.id] };
  const third = { ...lesson, id: "price", prerequisites: ["pv", lesson.id] };
  const atlas = buildAtlas([third, first, second], {
    bonds: ["金融市场", "债券", "发行"],
    valuation: ["估值", "现值"],
  });
  assert.equal(atlas.tree[0].children[0].children[0].label, "发行");
  assert.equal(atlas.edges.filter((e) => e.kind === "related").length, 1);
  assert.equal(atlas.edges.filter((e) => e.cross).length, 2);
  assert.equal(atlas.nodes[0].col, 1);
  assert.equal(atlas.nodes[1].col, 0);
});
test("前置关系禁止循环与失效引用，同领域同层级的节点不能重叠", () => {
  const a = { ...lesson, prerequisites: ["pv"] };
  const b = { ...lesson, id: "pv", prerequisites: [lesson.id] };
  assert.throws(() => buildAtlas([a, b], catalog.topics), /循环/);
  assert.throws(() => buildAtlas([a], catalog.topics), /未知前置/);
  const { nodes } = buildAtlas([lesson, { ...lesson, id: "other" }], catalog.topics);
  assert.notEqual(nodes[0].row, nodes[1].row);
});

test("拦截别名碰撞、空路径引用和重复课节", () => {
  const paths = [{ id: "intro", title: "入门", summary: "介绍", ids: ["unknown"] }];
  assert.throws(() => checkLinks([lesson], { ...catalog, paths }), /未知课程/);
  assert.throws(
    () =>
      checkLinks([lesson], { ...catalog, paths: [{ ...paths[0], ids: [lesson.id, lesson.id] }] }),
    /重复/,
  );
  assert.throws(
    () =>
      checkLinks(
        [lesson, { ...lesson, id: "other", title: "新名称", aliases: ["现金 流"] }],
        catalog,
      ),
    /知识名称重复/,
  );
});
