import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown, { type Components } from "react-markdown";
import { getLibrary } from "../../../library";
import { Figure } from "../../figure";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return getLibrary().lessons.map(({ id }) => ({ id }));
}

function findLesson(id: string) {
  return getLibrary().lessons.find((item) => item.id === id) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { title, summary } = findLesson((await params).id);
  return { title, description: summary };
}

const components: Components = {
  h2({ node, children }) {
    return <h2 id={`section-${node?.position?.start.line}`}>{children}</h2>;
  },
};
export default async function LessonPage({ params }: Props) {
  const { course, topics, sources, atlas, lessons: allLessons } = getLibrary();
  const lesson = findLesson((await params).id);
  const { id, title, titleEn, summary, topic, diagram, body } = lesson;
  const inCourse = course.some((item) => item.id === id);
  const levels = new Map(atlas.nodes.map((node) => [node.id, node.col]));
  const lessons = inCourse
    ? course
    : allLessons
        .filter((item) => item.topic === topic)
        .sort((a, b) => (levels.get(a.id) ?? 0) - (levels.get(b.id) ?? 0));
  const related = atlas.edges
    .filter((edge) => edge.from === id || edge.to === id)
    .map((edge) => (edge.from === id ? edge.to : edge.from));
  const index = lessons.findIndex((item) => item.id === id);
  const prev = lessons[index - 1],
    next = lessons[index + 1];
  const contents = body.split("\n").map((line, i) =>
    line.startsWith("## ") ? (
      <a key={line} href={`#section-${i + 1}`}>
        {line.slice(3)}
      </a>
    ) : null,
  );
  const directory = lessons.map((item, i) => (
    <Link
      key={item.id}
      aria-current={item.id === id ? "page" : undefined}
      href={`/learn/${item.id}`}
    >
      <span>{String(i + 1).padStart(2, "0")}</span>
      {item.title}
    </Link>
  ));
  return (
    <main id="main" className="reader">
      <nav className="tree" aria-label="学习路径">
        <h2>{inCourse ? "债券学习路径" : topics[topic].at(-1)}</h2>
        {directory}
      </nav>
      <article>
        <details className="compact">
          <summary>
            {inCourse ? "学习路径" : topics[topic].at(-1)} · 第 {index + 1} 节，共 {lessons.length}{" "}
            节
          </summary>
          {directory}
        </details>
        <p className="trail">
          <Link href={`/map#${id}`}>知识全景　/　{topics[topic].join("　/　")}</Link>
        </p>
        <h1>
          {title} <span lang="en">{titleEn}</span>
        </h1>
        <p className="lead">{summary}</p>
        {diagram && (
          <div id="diagram">
            <Figure diagram={diagram} />
          </div>
        )}
        <Markdown skipHtml components={components}>
          {body}
        </Markdown>
        <section className="sources" id="sources">
          <h2>参考来源</h2>
          <ol>
            {lesson.sources.map(({ id, locator }) => (
              <li key={`${id}-${locator}`}>
                <a href={sources[id].url} rel="noreferrer" target="_blank">
                  {sources[id].title}
                </a>{" "}
                <small>{locator}</small>
              </li>
            ))}
          </ol>
        </section>
        {related.length > 0 && (
          <div className="related">
            相关知识
            {related.map((id) => (
              <Link href={`/learn/${id}`} key={id}>
                {findLesson(id).title}
              </Link>
            ))}
          </div>
        )}
        <Link className="map-return" href={`/map#${id}`}>
          在全景图中查看「{title}」的关联
        </Link>
        <footer>
          {prev ? (
            <Link href={`/learn/${prev.id}`}>
              <small>上一节</small>
              {prev.title}
            </Link>
          ) : (
            <Link href="/#lessons">返回学习路径</Link>
          )}
          {next ? (
            <Link href={`/learn/${next.id}`}>
              <small>下一节</small>
              {next.title}
            </Link>
          ) : inCourse ? (
            <Link href="/#yield">试算债券价格</Link>
          ) : (
            <Link href="/gallery">浏览图解</Link>
          )}
        </footer>
      </article>
      <nav className="toc" aria-label="本页目录">
        <h2>本页目录</h2>
        {diagram && <a href="#diagram">核心图解</a>}
        {contents}
        <a href="#sources">参考来源</a>
      </nav>
    </main>
  );
}
