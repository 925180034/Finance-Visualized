import { type ModelId, models } from "@finance-visualized/knowledge/models";
import Link from "next/link";
import { getLibrary } from "../../library";
import { Icon } from "../study/icons";
import Calculator from "./calculator";
import "./lab.css";
export function LabPage({ id }: { id: ModelId }) {
  const { sources, lessons, paths } = getLibrary();
  const tool = models[id];
  const lesson = lessons.find((item) => item.id === tool.lesson);
  const chapter = paths.find((path) => path.ids.includes(tool.lesson));
  if (!lesson) throw new Error(`缺少模型对应的讲解 ${tool.lesson}`);
  const source = sources[id === "loan" ? "hunan-credit" : lesson.sources[0].id];
  return (
    <main id="main" className="workspace">
      <div className="lab-title">
        <h1>金融实验室</h1>
        {chapter && (
          <Link href={`/practice/${chapter.id}`}>
            {chapter.title} · 章节测试 <Icon name="arrow" />
          </Link>
        )}
      </div>
      <nav aria-label="交互模型">
        {Object.entries(models).map(([key, t]) => (
          <Link key={key} href={`/lab/${key}`} aria-current={key === id ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      <Calculator id={id} key={id} />
      <section className="explain">
        <h2>计算依据</h2>
        <strong>{tool.formula}</strong>
        <p>{tool.notes} 结果保留两位小数，按未舍入数值计算。</p>
        <div>
          <Link href={`/learn/${tool.lesson}`}>阅读「{lesson.title}」</Link>
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.title} ↗
          </a>
        </div>
      </section>
    </main>
  );
}
