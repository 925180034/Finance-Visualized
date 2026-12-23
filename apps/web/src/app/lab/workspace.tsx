import { type LabId, tools } from "@finance-visualized/knowledge/lab";
import Link from "next/link";
import { getLibrary } from "../../library";
import Calculator from "./calculator";
import "./lab.css";
export function LabPage({ id }: { id: LabId }) {
  const { sources, lessons } = getLibrary();
  const tool = tools[id];
  const lesson = lessons.find((item) => item.id === tool.lesson);
  const source =
    sources[id === "loan" ? "hunan-credit" : (lesson?.sources[0].id ?? "ecb-inflation")];
  return (
    <main id="main" className="workspace">
      <h1>金融实验室</h1>
      <nav aria-label="计算器">
        {Object.entries(tools).map(([key, t]) => (
          <Link key={key} href={`/lab/${key}`} aria-current={key === id ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      <Calculator id={id} key={id} />
      <section className="explain">
        <h2>计算依据</h2>
        <strong>{tool.formula}</strong>
        <p>{tool.notes} 明细显示到分，按未舍入数值汇总。</p>
        <div>
          <Link href={`/learn/${tool.lesson}`}>阅读「{lesson?.title}」</Link>
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.title} ↗
          </a>
        </div>
      </section>
    </main>
  );
}
