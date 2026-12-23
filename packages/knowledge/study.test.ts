import assert from "node:assert/strict";
import test from "node:test";
import {
  calendar,
  dayKey,
  empty,
  lastLesson,
  lessonUrl,
  nextSearches,
  parseStudy,
  visit,
} from "./study.ts";

test("重复阅读按本地自然日去重，保留独立收藏、进度和笔记", () => {
  const now = new Date(2024, 1, 29, 23, 59);
  const marks = {
    chart: true,
    saved: false,
    note: "第二年的利息",
    done: true,
    review: true,
    position: 0.43,
  };
  const state = { ...empty, entries: { interest: marks } };
  const first = visit(state, "interest", undefined, now);
  const second = visit(first, "credit", "money", now);
  const again = visit(second, "interest", "time", new Date(+now + 1));
  const next = visit(again, "interest", undefined, new Date(+now + 60000));
  assert.deepEqual(first.days["2024-02-29"], ["interest"]);
  assert.deepEqual(next.days, { "2024-02-29": ["interest", "credit"], "2024-03-01": ["interest"] });
  assert.deepEqual(next.entries.interest, { ...marks, path: undefined, read: +now + 60000 });
  assert.equal(second.entries.credit.done, undefined);
  assert.deepEqual(empty.entries, {});
});

test("继续学习只定位到仍然可用的知识点，并保留入口专题", () => {
  const now = new Date();
  let state = visit(empty, "credit", undefined, now);
  state = visit(state, "compound-interest", "time", new Date(+now + 1));
  state = visit(state, "retired", undefined, new Date(+now + 2));
  const id = lastLesson(state, ["credit", "compound-interest"]);
  assert.equal(lessonUrl(id, state.entries[id].path), "/learn/compound-interest?path=time");
  assert.equal(lessonUrl("credit"), "/learn/credit");
  assert.equal(lastLesson(state, ["new"]), undefined);
});

test("学习日历以周一为起点，覆盖闰日和本周日", () => {
  const today = new Date(2024, 1, 29, 0, 1);
  const days = calendar(today, 2);
  assert.equal(days.length, 14);
  assert.equal(days[0], "2024-02-19");
  assert.equal(days[10], dayKey(today));
  assert.equal(days.at(-1), "2024-03-03");
  assert.equal(new Set(calendar(today)).size, 16 * 7);
});

test("最近搜索去空格、忽略大小写去重，最多保留六条", () => {
  const history = ["etf", "复利", "单利", "债券", "风险", "利率"];
  assert.deepEqual(nextSearches(history, "   "), history);
  assert.deepEqual(nextSearches(history, " ETF "), ["ETF", ...history.slice(1)]);
  assert.deepEqual(nextSearches(history, "基金"), ["基金", ...history.slice(0, 5)]);
});

test("本地数据能往返保存，拒绝损坏的 JSON、非法日期和越界的阅读位置", () => {
  assert.equal(parseStudy(null), empty);
  const data = { ...visit(empty, "credit", "money", new Date()), font: "large" };
  assert.deepEqual(parseStudy(JSON.stringify(data)), data);
  assert.throws(() => parseStudy("{"));
  assert.throws(() => parseStudy(JSON.stringify({ ...empty, days: { "2023-02-29": [] } })));
  assert.throws(() =>
    parseStudy(JSON.stringify({ ...empty, entries: { credit: { position: 2 } } })),
  );
});
