"use client";
import type { Question } from "@finance-visualized/knowledge";
import { freshRound, mistakes, saveRound } from "@finance-visualized/knowledge/practice";
import type { Route } from "@finance-visualized/knowledge/study";
import Image from "next/image";
import Link from "next/link";
import { pathIcons } from "../path-icons";
import { StorageNotice } from "../study/controls";
import { Icon } from "../study/icons";
import { update, useStudy } from "../study/store";

export default function Hub({ bank, paths }: { bank: Question[]; paths: Route[] }) {
  const state = useStudy();
  const { attempts = {}, rounds = {} } = state;
  const wrong = mistakes(state, bank);
  const done = bank.filter((q) => attempts[q.id]).length;
  const review = rounds.mistakes;
  return (
    <>
      <Link className="back-track" href="/study">
        <Icon name="back" /> 我的学习
      </Link>
      <div className="practice-title">
        <h1>练习与错题</h1>
        <a href="#mistakes">错题本 · {wrong.length} 题 ↓</a>
      </div>
      <StorageNotice />
      <div className="practice-stats">
        <span>
          已练 <b>{done}</b> / {bank.length} 题
        </span>
        <span>
          最近一次答对 <b>{done - wrong.length}</b> 题
        </span>
        <span>
          待重练 <b>{wrong.length}</b> 题
        </span>
      </div>
      <h2>章节测试</h2>
      <div className="chapters">
        {paths.map((path) => {
          const round = rounds[path.id];
          const count = path.ids.filter((id) => attempts[id]).length;
          const end = round && round.index === round.ids.length;
          return (
            <Link key={path.id} href={`/practice/${path.id}`}>
              <Image
                src={`/symbols/${pathIcons[path.id] ?? "book"}.svg`}
                alt=""
                width={39}
                height={39}
                unoptimized
              />
              <span>
                <b>{path.title}</b>
                <small>
                  已练 {count} / {path.ids.length} 题
                </small>
              </span>
              <span>
                {end ? "查看成绩" : round ? "继续" : "开始"} <Icon name="arrow" />
              </span>
            </Link>
          );
        })}
      </div>
      <section id="mistakes">
        <div className="practice-title">
          <h2>错题本</h2>
          {wrong.length > 0 && (
            <Link
              href="/practice/mistakes"
              className="begin"
              onClick={() =>
                update((s) =>
                  saveRound(s, "mistakes", freshRound(mistakes(s, bank).map((q) => q.id))),
                )
              }
            >
              重练全部 <Icon name="arrow" />
            </Link>
          )}
        </div>
        {review && review.index < review.ids.length && (
          <Link className="continue-review" href="/practice/mistakes">
            继续上次重练 · 第 {review.index + 1} / {review.ids.length} 题 <Icon name="arrow" />
          </Link>
        )}
        {!wrong.length && (
          <p>{done ? "目前没有待重练的题。" : "答错的题目会收录在这里，答对后自动移出。"}</p>
        )}
        {wrong.map((q) => (
          <div className="mistake-row" key={q.id}>
            <div>
              <Link href={`/learn/${q.id}`}>
                {q.title} <Icon name="arrow" />
              </Link>
              <small>累计答错 {attempts[q.id].misses} 次</small>
              <p>{q.question}</p>
            </div>
            <Link
              href="/practice/mistakes"
              onClick={() => update((s) => saveRound(s, "mistakes", freshRound([q.id])))}
            >
              重做 <Icon name="arrow" />
            </Link>
          </div>
        ))}
      </section>
      <p className="practice-hint">
        随堂自测、章节测试和重练共用本机记录。每题以最近一次作答为准，章节成绩单独保留。
      </p>
    </>
  );
}
