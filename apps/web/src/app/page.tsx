import Image from "next/image";
import Link from "next/link";
import { getLibrary } from "../library";
import { Experiment } from "./experiment";
import { Plate } from "./plate";
import { PathPicker, Resume, StartSearch } from "./start";
import "./home.css";

export default function Home() {
  const { paths, lessons, course } = getLibrary();
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const routes = paths.map(({ id, title, summary, ids }) => ({
    id,
    title,
    summary,
    items: ids.map((key) => ({ id: key, title: byId.get(key)?.title })),
  }));
  return (
    <main id="main">
      <section className="opening">
        <svg className="street" aria-hidden="true" viewBox="0 0 460 370">
          <use href="/left.svg#street" />
          <use className="front-coin" href="/left.svg#front-coin" />
          <use href="/left.svg#glints" />
        </svg>
        <svg className="market" aria-hidden="true" viewBox="0 0 460 370">
          <use href="/right.svg#market" />
          <use className="trend" href="/right.svg#curve" />
          <use href="/right.svg#quotes" />
          <use className="airplane" href="/right.svg#plane" />
        </svg>
        <div className="intro">
          <h1>
            用图解，读懂<span>金融</span>
          </h1>
          <p>从一笔钱的时间价值，到股票、债券与基金。</p>
          <StartSearch />
          <div className="quick">
            热门概念{" "}
            {["compound-interest", "etf", "pe-ratio", "inflation"].map((id) => (
              <Link key={id} href={`/learn/${id}`}>
                {id === "etf" ? "ETF" : byId.get(id)?.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="shelf">
        <Resume lessons={lessons.map(({ id, title }) => ({ id, title }))} />
        <section id="paths">
          <div className="heading">
            <h2>专题学习</h2>
            <Link href="/map">探索知识全景 →</Link>
          </div>
          <PathPicker paths={routes} />
        </section>
        <section>
          <div className="heading">
            <h2>精选图解</h2>
            <Link href="/gallery">全部 {lessons.filter((l) => l.diagram).length} 张图解 →</Link>
          </div>
          <div className="featured">
            {["bond-cash-flows", "compound-interest", "yield-to-maturity", "nav"].map((id) => {
              const lesson = byId.get(id);
              if (!lesson?.diagram) return null;
              return (
                <Link key={id} href={`/learn/${id}`}>
                  <Plate id={lesson.diagram.id} alt={lesson.diagram.alt} />
                  <h3>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                </Link>
              );
            })}
          </div>
        </section>
        <section id="lessons">
          <div className="heading">
            <h2>读懂一张债券</h2>
            <Link href="/lab">金融实验室 →</Link>
          </div>
          <div className="home-grid">
            <div>
              <Image
                className="certificate"
                width={600}
                height={334}
                unoptimized
                src="/bond.svg"
                alt="三年期教学债券，面值一万元，年利率 1.62%"
              />
              <ol className="path-list">
                {course.map(({ id, title }, i) => (
                  <li key={id}>
                    <Link href={`/learn/${id}`}>
                      <span className="ordinal">0{i + 1}</span>
                      <h3>{title}</h3>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
            <Experiment />
          </div>
        </section>
      </div>
    </main>
  );
}
