import Link from "next/link";
import { getLibrary } from "../../library";
import Explorer from "./explorer";
import "./map.css";

export const metadata = {
  title: "知识全景",
  description: "按领域与专题浏览金融知识，沿着前置关系探索图解。",
};
export default function MapPage() {
  const { atlas, topics, lessons } = getLibrary();
  const domains = Array.from(new Set(Object.values(topics).map((path) => path[0])));
  return (
    <main id="main" className="atlas">
      <div className="atlas-heading">
        <h1>金融知识全景</h1>
        <p>
          已收录 {atlas.domains.length} 个领域　·　{new Set(lessons.map((l) => l.topic)).size}{" "}
          个专题　·　{atlas.nodes.length} 个知识点
        </p>
      </div>
      <Explorer atlas={atlas} />
      <details className="roadmap">
        <summary>
          查看全部 {domains.length} 个领域与 {Object.keys(topics).length} 个专题规划
        </summary>
        <p>带链接的专题已有讲解，其余为后续计划。</p>
        <div>
          {domains.map((name) => (
            <section key={name}>
              <h2>{name}</h2>
              {Object.entries(topics)
                .filter(([, path]) => path[0] === name)
                .map(([id, path]) => {
                  const first = lessons.find((l) => l.topic === id);
                  const text = path.slice(1).join(" · ");
                  return first ? (
                    <Link key={id} href={`/learn/${first.id}`}>
                      {text}
                    </Link>
                  ) : (
                    <span key={id}>{text}</span>
                  );
                })}
            </section>
          ))}
        </div>
      </details>
    </main>
  );
}
