import Image from "next/image";
import Link from "next/link";
import { getLibrary } from "../library";
import { Experiment } from "./experiment";

export default function Home() {
  const { course: lessons, start } = getLibrary();
  return (
    <main id="main">
      <div className="spread">
        <div className="cover">
          <div>
            <h1>读懂一张债券</h1>
            <p>
              从每年收到的利息，到今天愿意付的价格。
              <br />
              跟着同一张三年期债券，算清每一笔钱。
            </p>
            <Link className="begin" href={`/learn/${start}`}>
              开始学习
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </Link>
          </div>
          <Image
            className="certificate"
            width={600}
            height={334}
            unoptimized
            loading="eager"
            src="/bond.svg"
            alt="三年期附息债券教学示例，面值 10,000 元，年利率 1.62%，每年付息。"
          />
        </div>
      </div>
      <div className="home-grid">
        <section id="lessons">
          <div className="heading">
            <h2>债券学习路径</h2>
            <span>共 {lessons.length} 节</span>
          </div>
          <ol className="path-list">
            {lessons.map(({ id, title, titleEn, summary }, i) => (
              <li key={id}>
                <Link href={`/learn/${id}`}>
                  <span className="ordinal">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>
                      {title} <span lang="en">{titleEn}</span>
                    </h3>
                    <p>{summary}</p>
                  </div>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <Experiment />
      </div>
    </main>
  );
}
