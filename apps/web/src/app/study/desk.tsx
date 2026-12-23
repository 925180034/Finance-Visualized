"use client";
import {
  calendar,
  dayKey,
  lastLesson,
  lessonUrl,
  type Route,
} from "@finance-visualized/knowledge/study";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pathIcons as symbols } from "../path-icons";
import { Mark, Note, StorageNotice } from "./controls";
import { Icon } from "./icons";
import { useStudy } from "./store";

type Lesson = { id: string; title: string; chart?: string; correct?: number };
const filters = {
  recent: ["最近浏览", "读过的知识点会按日期出现在这里。"],
  saved: ["我的收藏", "在文章里点「收藏」，或在图下点「收藏图解」。"],
  note: ["我的笔记", "阅读时点「笔记」，把想法写在对应知识点下。"],
  review: ["待复习", "把还没弄懂的知识点标为「待复习」，方便回来重读。"],
  done: ["已学完", "读完一节课，点文末的「标记为已学完」。"],
};
type Tab = keyof typeof filters;

const dateText = (day: string) => day.replace(/-/g, ".");
function Activity({ date, pick }: { date: string; pick: (key: string) => void }) {
  const { days } = useStudy();
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(dayKey(new Date()));
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  const dates = today ? calendar(new Date(`${today}T12:00:00`)) : [];
  const [hover, setHover] = useState("");
  const selected = hover || date || today;
  return (
    <section className="activity">
      <div>
        <h2>学习日历</h2>
        <span>近 16 周</span>
      </div>
      <div className="calendar">
        {["一", "", "三", "", "五", "", "日"].map((label, i) => (
          <span key={dates[i] || String(i + 1)}>{label}</span>
        ))}
        {dates.map((d) => {
          const count = days[d]?.length ?? 0;
          const label = `${dateText(d)} · 阅读 ${count} 篇`;
          const level = count >= 5 ? 4 : Math.min(count, 3);
          return d > today ? (
            <span key={d} />
          ) : (
            <button
              key={d}
              type="button"
              disabled={!count}
              aria-label={label}
              title={label}
              data-level={level}
              aria-pressed={date === d}
              onMouseEnter={() => setHover(d)}
              onMouseLeave={() => setHover("")}
              onFocus={() => setHover(d)}
              onBlur={() => setHover("")}
              onClick={() => pick(d === date ? "" : d)}
            />
          );
        })}
      </div>
      <div className="scale">
        <span>
          {selected === today ? "今天" : dateText(selected)}读了 {days[selected]?.length ?? 0} 篇
        </span>
        <span>
          少<i />
          <i />
          <i />
          <i />
          <i />多
        </span>
      </div>
    </section>
  );
}

export default function Desk({ lessons, paths }: { lessons: Lesson[]; paths: Route[] }) {
  const data = useStudy();
  const { days, entries } = data;
  const [tab, setTab] = useState<Tab>("recent");
  const [date, setDate] = useState("");
  const ids = lessons.map((l) => l.id);
  const last = lastLesson(data, ids);
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const read = ids.filter((id) => entries[id]?.read);
  const practiced = lessons.filter((l) => l.correct !== undefined && data.attempts?.[l.id]);
  const mistakes = practiced.filter((l) => data.attempts?.[l.id]?.choice !== l.correct);
  const completed = ids.filter((id) => entries[id]?.done);
  const href = (id: string) => lessonUrl(id, entries[id]?.path);
  const start = paths[0];
  const groups = Object.keys(days)
    .filter((d) => !date || d === date)
    .sort()
    .reverse();
  const visible = ids
    .filter((id) => {
      const item = entries[id];
      if (!item) return false;
      if (tab === "saved") return item.saved || item.chart;
      if (tab === "recent") return !!item.read;
      return item[tab];
    })
    .sort((a, b) =>
      tab === "note"
        ? (entries[b].edited ?? 0) - (entries[a].edited ?? 0)
        : (entries[b].read ?? 0) - (entries[a].read ?? 0),
    );
  function row(id: string) {
    const lesson = byId.get(id);
    if (!lesson) return null;
    const item = entries[id];
    const chartOnly = tab === "saved" && !item?.saved;
    return (
      <li key={id}>
        <div className="record-line">
          <Link href={href(id) + (chartOnly ? "#diagram" : "")}>
            <Icon name={chartOnly ? "picture" : tab === "note" ? "note" : "book"} />
            {chartOnly ? lesson.chart : lesson.title}
          </Link>
          {tab === "note" ? (
            <Note id={id} title={lesson.title} editing />
          ) : tab === "recent" ? (
            <span>{item?.done ? "已学完" : "已浏览"}</span>
          ) : (
            <Mark id={id} kind={chartOnly ? "chart" : tab} />
          )}
        </div>
        {tab === "saved" && item.chart && item.saved && (
          <div className="record-line saved-chart">
            <Link href={`${href(id)}#diagram`}>{lesson.chart}</Link>
            <Mark id={id} kind="chart" />
          </div>
        )}
        {tab === "note" && <p>{item.note}</p>}
      </li>
    );
  }
  return (
    <>
      <div className="overview">
        <div>
          <section className="summary">
            <Image
              className="study-book"
              src="/study.svg"
              alt=""
              width={260}
              height={190}
              unoptimized
            />
            <h1>我的学习</h1>
            <dl>
              <div>
                <dt>读过知识点</dt>
                <dd>
                  {read.length} <span>/ {ids.length}</span>
                </dd>
              </div>
              <div>
                <dt>已学完</dt>
                <dd>
                  {completed.length} <span>节</span>
                </dd>
              </div>
              <div>
                <dt>累计学习</dt>
                <dd>
                  {Object.keys(days).length} <span>天</span>
                </dd>
              </div>
            </dl>
            <Link
              className="begin"
              href={last ? href(last) : start ? lessonUrl(start.ids[0], start.id) : "/#paths"}
            >
              {last
                ? `继续学习 · ${byId.get(last)?.title}`
                : start
                  ? `开始学习 · ${start.title}`
                  : "选择专题"}
              <Icon name="arrow" />
            </Link>
          </section>
          <Activity
            date={date}
            pick={(d) => {
              setDate(d);
              setTab("recent");
            }}
          />
        </div>
      </div>
      <Link className="practice-row" href="/practice">
        <Icon name="practice" />
        <b>练习与错题</b>
        <span>已练 {practiced.length} 题</span>
        <span>错题 {mistakes.length} 题</span>
        <Icon name="arrow" />
      </Link>
      <div className="desk">
        <section className="records" aria-label="学习记录">
          <div className="record-tabs">
            {(Object.keys(filters) as Tab[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                onClick={() => {
                  setTab(key);
                  setDate("");
                }}
              >
                {filters[key][0]}
              </button>
            ))}
          </div>
          <StorageNotice />
          {date && (
            <button type="button" className="show-dates" onClick={() => setDate("")}>
              显示所有日期 <Icon name="close" />
            </button>
          )}
          {!visible.length ? (
            <div className="empty">
              <Image src="/symbols/book.svg" width={56} height={56} alt="" unoptimized />
              <p>{filters[tab][1]}</p>
              <Link href={tab === "saved" ? "/gallery" : "/#paths"}>
                {tab === "saved" ? "浏览图解图库" : "选择学习专题"} →
              </Link>
            </div>
          ) : tab === "recent" ? (
            groups.map((day) => (
              <section key={day} className="record-day">
                <h2>{dateText(day)}</h2>
                <ul>{days[day].map(row)}</ul>
              </section>
            ))
          ) : (
            <ul>{visible.map(row)}</ul>
          )}
          <p className="local-info">记录和笔记仅存于本机浏览器，清除网站数据会丢失。</p>
        </section>
        <aside className="path-progress">
          <h2>专题进度</h2>
          {paths.map((path) => {
            const done = path.ids.filter((id) => entries[id]?.done).length;
            const next = path.ids.find((id) => !entries[id]?.done) ?? path.ids[0];
            return (
              <Link
                key={path.id}
                href={lessonUrl(next, path.id)}
                title={`阅读${byId.get(next)?.title}`}
              >
                <Image
                  src={`/symbols/${symbols[path.id] ?? "book"}.svg`}
                  alt=""
                  width={37}
                  height={37}
                  unoptimized
                />
                <span>
                  {path.title}
                  <span>
                    {done} / {path.ids.length}
                  </span>
                </span>
                <span className="segments" aria-hidden="true">
                  {path.ids.map((id) => (
                    <i key={id} data-done={!!entries[id]?.done} />
                  ))}
                </span>
              </Link>
            );
          })}
        </aside>
      </div>
    </>
  );
}
