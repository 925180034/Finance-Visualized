"use client";
import type { Question } from "@finance-visualized/knowledge";
import {
  advance,
  freshRound,
  mistakes,
  roundFor,
  saveRound,
  submit,
} from "@finance-visualized/knowledge/practice";
import Link from "next/link";
import { useRef } from "react";
import { StorageNotice } from "../study/controls";
import { Icon } from "../study/icons";
import { update, useStudy } from "../study/store";
import { Challenge } from "./question";

export default function Session({
  name,
  title,
  bank,
}: {
  name: string;
  title: string;
  bank: Question[];
}) {
  const state = useStudy();
  const { index, ids, answers } = roundFor(state, name, bank);
  const questions = ids.map((id) => bank.find((q) => q.id === id) as Question);
  const count = ids.length;
  const active = questions[index];
  const correct = questions.filter((q, i) => q.correct === answers[i]).length;
  const retry = mistakes(
    state,
    questions.filter((q, i) => answers[i] !== q.correct),
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const focus = () => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  };
  function restart() {
    update((s) => saveRound(s, name, freshRound(ids)));
    focus();
  }
  const review = name === "mistakes";
  return (
    <>
      <Link className="back-track" href="/practice">
        <Icon name="back" /> 练习与错题
      </Link>
      <div className="practice-title">
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        {count > 0 && <span>{active ? `第 ${index + 1} / ${count} 题` : "本次成绩"}</span>}
      </div>
      <StorageNotice />
      {!count ? (
        <div className="test-empty">
          <p>目前没有待重练的题。</p>
          <Link href="/practice">
            选择章节 <Icon name="arrow" />
          </Link>
        </div>
      ) : active ? (
        <section className="exam">
          <ol className="test-steps" aria-label="本次进度">
            {questions.map((q, i) => {
              const status =
                answers[i] === undefined ? "" : answers[i] === q.correct ? "答对" : "答错";
              return (
                <li
                  key={q.id}
                  data-state={status}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`第 ${i + 1} 题，${status || "未答"}`}
                />
              );
            })}
          </ol>
          <div className="item-heading">
            <b>单选题 · {active.title}</b>
            <span>已答对 {correct} 题</span>
          </div>
          <Challenge
            key={active.id}
            q={active}
            answer={answers[index]}
            grade={(choice) => {
              update((state) => submit(state, name, bank, active.id, choice, Date.now()));
            }}
            next={() => {
              update((state) => advance(state, name, active.id));
              focus();
            }}
            action={index === count - 1 ? "查看成绩" : "下一题"}
          />
          <p className="practice-hint">提交后可查看解析，中途离开可在本机继续。</p>
        </section>
      ) : (
        <section className="report">
          <div className="score-line">
            <div className="result-ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" stroke="var(--edge)" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="var(--primary)"
                  pathLength="100"
                  strokeDasharray={`${(100 * correct) / count} 100`}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <b>{Math.round((100 * correct) / count)}%</b>
            </div>
            <div>
              <h2>
                答对 {correct} / {count} 题
              </h2>
              <p>
                {correct === count
                  ? "全部答对了。"
                  : `本次答错 ${count - correct} 题，展开题目可回看解析。`}
              </p>
            </div>
          </div>
          <div className="report-actions">
            {retry.length > 0 &&
              (review ? (
                <button
                  className="begin"
                  type="button"
                  onClick={() => {
                    update((s) => saveRound(s, name, freshRound(retry.map((q) => q.id))));
                    focus();
                  }}
                >
                  重练错题 · {retry.length}
                </button>
              ) : (
                <Link
                  className="begin"
                  href="/practice/mistakes"
                  onClick={() =>
                    update((s) => saveRound(s, "mistakes", freshRound(retry.map((q) => q.id))))
                  }
                >
                  重练错题 · {retry.length}
                </Link>
              ))}
            {!review && (
              <button type="button" className={retry.length ? "" : "begin"} onClick={restart}>
                再测一次
              </button>
            )}
            <Link href="/practice">
              {review ? "返回练习" : "其他章节"} <Icon name="arrow" />
            </Link>
          </div>
          {questions.map((q, i) => {
            const right = answers[i] === q.correct;
            return (
              <details key={q.id}>
                <summary>
                  <span data-right={right}>
                    <Icon name={right ? "check" : "close"} />
                    {right ? "答对" : "答错"}
                  </span>
                  {i + 1}. {q.question}
                </summary>
                {q.context && <p>{q.context}</p>}
                {!right && <p>你的选择为「{q.choices[answers[i]]}」</p>}
                <p>正确答案为「{q.choices[q.correct]}」</p>
                <p>{q.answer}</p>
                <Link href={`/learn/${q.id}`}>
                  回顾「{q.title}」 <Icon name="arrow" />
                </Link>
              </details>
            );
          })}
        </section>
      )}
    </>
  );
}
