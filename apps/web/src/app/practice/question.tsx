"use client";
import type { Question } from "@finance-visualized/knowledge";
import { recordAnswer } from "@finance-visualized/knowledge/practice";
import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "../study/icons";
import { update, useStudy } from "../study/store";
import "./question.css";

export function Challenge({
  q,
  answer,
  grade,
  next,
  action,
  inline = false,
}: {
  q: Question;
  answer?: number;
  grade: (picked: number) => void;
  next: () => void;
  action: string;
  inline?: boolean;
}) {
  const [picked, setPicked] = useState<number>();
  const group = useId();
  const locked = answer !== undefined;
  const right = answer === q.correct;
  const { attempts } = useStudy();
  const offset = Math.max(0, (attempts?.[q.id]?.total ?? 0) - Number(locked)) % 3;
  const order = q.choices.map((_, i) => (i + offset) % 3);
  const letter = (index: number) => "ABC"[order.indexOf(index)];
  return (
    <div className="challenge">
      <fieldset disabled={locked}>
        <legend>{q.question}</legend>
        {q.context && <p className="conditions">{q.context}</p>}
        {order.map((i) => {
          const status = locked
            ? i === q.correct
              ? "correct"
              : i === answer
                ? "miss"
                : undefined
            : undefined;
          return (
            <label key={i} data-state={status}>
              <input
                type="radio"
                name={group}
                value={i}
                checked={(answer ?? picked) === i}
                onChange={() => setPicked(i)}
              />
              <span>{letter(i)}</span>
              {q.choices[i]}
              {status && (
                <span
                  role="img"
                  className="verdict"
                  aria-label={status === "correct" ? "正确答案" : "你的错误选项"}
                >
                  <Icon name={status === "correct" ? "check" : "close"} />
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      <div aria-live="polite">
        {locked && (
          <div className="solution" data-wrong={!right}>
            <b>{right ? "回答正确" : `答错了，正确答案是 ${letter(q.correct)}`}</b>
            {!right && <small>已收录到错题本</small>}
            <p>{q.answer}</p>
            {!inline && (
              <Link href={`/learn/${q.id}`}>
                回顾「{q.title}」 <Icon name="arrow" />
              </Link>
            )}
          </div>
        )}
      </div>
      <div className="submit-line">
        {inline && (
          <Link href="/practice">
            练习与错题 <Icon name="arrow" />
          </Link>
        )}
        <button
          type="button"
          className="begin"
          disabled={!locked && picked === undefined}
          onClick={() => {
            if (locked) {
              setPicked(undefined);
              next();
            } else if (picked !== undefined) grade(picked);
          }}
        >
          {locked ? action : "提交答案"}
          {!inline && <Icon name="arrow" />}
        </button>
      </div>
    </div>
  );
}

export function SelfTest({ q, chapter }: { q: Question; chapter?: string }) {
  const [answer, setAnswer] = useState<number>();
  return (
    <section className="inline-test" id="exercise">
      <div>
        <h2>随堂自测</h2>
        {chapter && (
          <Link href={`/practice/${chapter}`}>
            章节测试 <Icon name="arrow" />
          </Link>
        )}
      </div>
      <Challenge
        inline
        q={q}
        answer={answer}
        grade={(choice) => {
          update((s) => recordAnswer(s, q, choice, Date.now()));
          setAnswer(choice);
        }}
        next={() => setAnswer(undefined)}
        action="再做一次"
      />
    </section>
  );
}
