import type { Question } from "./index.ts";
import type { Round, Study } from "./study.ts";

export function mistakes(state: Study, bank: Question[]) {
  const attempts = state.attempts ?? {};
  return bank
    .filter((q) => attempts[q.id] && attempts[q.id].choice !== q.correct)
    .sort((a, b) => attempts[b.id].at - attempts[a.id].at);
}

export function recordAnswer(state: Study, q: Question, choice: number, at: number): Study {
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) return state;
  const prior = state.attempts?.[q.id];
  const next = {
    at,
    choice,
    total: (prior?.total ?? 0) + 1,
    misses: (prior?.misses ?? 0) + Number(choice !== q.correct),
  };
  return { ...state, attempts: { ...state.attempts, [q.id]: next } };
}

export function freshRound(ids: string[]): Round {
  return { ids, index: 0, answers: [] };
}

export function roundFor(state: Study, name: string, bank: Question[]): Round {
  const saved = state.rounds?.[name];
  const review = name === "mistakes";
  const ids = (review ? mistakes(state, bank) : bank).map((q) => q.id);
  if (saved) {
    // 本轮错题答对后已移出错题本，当前题的解析和本轮成绩仍须可见。
    if (review && saved.ids.every((id) => bank.some((q) => q.id === id))) return saved;
    if (!review && ids.length === saved.ids.length && ids.every((id, i) => id === saved.ids[i]))
      return saved;
  }
  return freshRound(ids);
}

export function saveRound(state: Study, name: string, round: Round): Study {
  const rounds = { ...state.rounds };
  if (round.ids.length) rounds[name] = round;
  else delete rounds[name];
  return { ...state, rounds };
}

// 交卷和记录错题一次写入，重复提交或其他标签页已切换题目时不重复计分。
export function submit(
  state: Study,
  name: string,
  bank: Question[],
  id: string,
  choice: number,
  at: number,
) {
  const round = roundFor(state, name, bank);
  const q = bank.find((q) => q.id === id);
  if (!q || round.ids[round.index] !== id || round.answers.length !== round.index) return state;
  const next = recordAnswer(state, q, choice, at);
  return next === state
    ? state
    : saveRound(next, name, { ...round, answers: [...round.answers, choice] });
}

export function advance(state: Study, name: string, id: string) {
  const round = state.rounds?.[name];
  if (!round || round.ids[round.index] !== id || round.answers.length !== round.index + 1)
    return state;
  return saveRound(state, name, { ...round, index: round.index + 1 });
}
