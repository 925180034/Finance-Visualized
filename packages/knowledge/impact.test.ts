import assert from "node:assert/strict";
import test from "node:test";
import { findImpact } from "./impact.ts";
import type { Lesson } from "./index.ts";

test("换版核查包含后续知识和共用图解，相关知识只提示一层", () => {
  const base: Lesson = {
    id: "a",
    title: "例子",
    topic: "math",
    summary: "摘要",
    body: "正文",
    sources: [{ id: "book", locator: "第一章" }],
    related: [],
    prerequisites: [],
  };
  const other = { ...base, sources: [{ id: "another", locator: "第一节" }] };
  const diagram = { id: "timeline", caption: "现金流", alt: "流向" };
  const lessons = [
    base,
    { ...other, id: "b", prerequisites: ["a"] },
    { ...other, id: "c", prerequisites: ["b"], diagram },
    { ...other, id: "d", diagram },
    { ...other, id: "e", related: ["a", "f"] },
    { ...other, id: "f" },
  ];
  for (const id of ["book", "a"]) {
    const result = findImpact(lessons, id);
    assert.deepEqual(
      result.map((item) => [item.id, item.reviewOnly]),
      [
        ["a", false],
        ["b", false],
        ["c", false],
        ["d", true],
        ["e", true],
      ],
    );
  }
  assert.deepEqual(findImpact(lessons, "unknown"), []);
});
