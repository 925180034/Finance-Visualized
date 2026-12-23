import assert from "node:assert/strict";
import test from "node:test";
import { makeQuestions, readLibrary } from "./index.ts";
import {
  advance,
  freshRound,
  mistakes,
  recordAnswer,
  roundFor,
  saveRound,
  submit,
} from "./practice.ts";
import { empty, parseStudy } from "./study.ts";

const { questions, lessons, paths } = readLibrary("content", "apps/web/public/diagrams");
const [q1, q2] = questions;
const bank = [q1, q2];
const ids = bank.map((q) => q.id);
const wrong = (n: number) => (n + 1) % 3;

test("章节选项与自测一一对应，缺题、越界、重复选项不能通过", () => {
  for (const path of paths)
    for (const id of path.ids) {
      const q = questions.find((q) => q.id === id);
      assert.ok(q);
      const ex = lessons.find((l) => l.id === id)?.exercise;
      assert.equal(q.question, ex?.question);
      assert.equal(q.answer, ex?.answer);
      assert.ok(q.choices[q.correct]);
    }
  const valid = { choices: ["甲", "乙", "丙"], correct: 2 };
  assert.throws(() => makeQuestions(lessons, { unknown: valid }));
  assert.throws(() => makeQuestions(lessons, { [q1.id]: { ...valid, correct: 3 } }));
  assert.throws(() =>
    makeQuestions(lessons, { [q1.id]: { ...valid, choices: ["甲", "乙", "甲 "] } }),
  );
});

test("保留旧版学习记录，续答不重复计分，未提交时不能跳题", () => {
  const before = parseStudy(
    JSON.stringify({
      ...empty,
      entries: { [q1.id]: { note: "随笔", review: true } },
      font: "large",
    }),
  );
  assert.equal(advance(before, "time", q1.id), before);
  assert.equal(submit(before, "time", bank, q2.id, 0, 7), before);
  assert.equal(submit(before, "time", bank, q1.id, -1, 7), before);
  const first = submit(before, "time", bank, q1.id, wrong(q1.correct), 7);
  const saved = parseStudy(JSON.stringify(first));
  assert.equal(submit(saved, "time", bank, q1.id, q1.correct, 8), saved);
  assert.equal(roundFor(saved, "time", bank).index, 0);
  assert.equal(saved.attempts?.[q1.id].misses, 1);
  const next = advance(saved, "time", q1.id);
  assert.equal(advance(next, "time", q1.id), next);
  const done = advance(submit(next, "time", bank, q2.id, q2.correct, 9), "time", q2.id);
  assert.deepEqual(done.rounds?.time, { ids, index: 2, answers: [wrong(q1.correct), q2.correct] });
  assert.deepEqual(done.entries, before.entries);
  assert.equal(done.font, "large");
  assert.deepEqual(mistakes(done, bank), [q1]);
  assert.deepEqual(roundFor(done, "time", [q2, q1]), freshRound(ids.slice().reverse()));
});

test("错题由最近一次作答决定，重练队列在本轮固定，章节成绩独立", () => {
  let s = recordAnswer(empty, q1, wrong(q1.correct), 1);
  s = recordAnswer(s, q1, wrong(q1.correct), 2);
  s = recordAnswer(s, q2, wrong(q2.correct), 3);
  const chapter = { ids, answers: bank.map((q) => wrong(q.correct)), index: 2 };
  s = saveRound(s, "time", chapter);
  assert.deepEqual(mistakes(s, bank), [q2, q1]);
  s = submit(s, "mistakes", bank, q2.id, q2.correct, 4);
  assert.deepEqual(mistakes(s, bank), [q1]);
  s = advance(parseStudy(JSON.stringify(s)), "mistakes", q2.id);
  assert.deepEqual(roundFor(s, "mistakes", bank).ids, [q2.id, q1.id]);
  s = advance(submit(s, "mistakes", bank, q1.id, q1.correct, 5), "mistakes", q1.id);
  assert.deepEqual(mistakes(s, bank), []);
  assert.equal(s.attempts?.[q1.id].total, 3);
  assert.equal(s.attempts?.[q1.id].misses, 2);
  assert.equal(s.rounds?.mistakes.index, 2);
  assert.deepEqual(s.rounds?.time, chapter);
  assert.deepEqual(mistakes(recordAnswer(s, q2, wrong(q2.correct), 6), bank), [q2]);
});

test("拒绝已损坏的答题位置与选项，删除失效题目后可重新开始", () => {
  for (const round of [
    { ids, index: 2, answers: [] },
    { ids, index: 0, answers: [0, 0] },
    { ids, index: 0, answers: [3] },
    { ids: ["a", "a"], index: 0, answers: [] },
  ]) {
    assert.throws(() => parseStudy(JSON.stringify(saveRound(empty, "time", round))));
  }
  const state = saveRound(empty, "mistakes", freshRound(["retired"]));
  assert.deepEqual(roundFor(state, "mistakes", bank), freshRound([]));
});
