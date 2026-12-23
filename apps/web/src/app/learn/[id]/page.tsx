import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown, { type Components } from "react-markdown";
import { getLibrary } from "../../../library";
import { Figure } from "../../figure";
import { Navigation } from "./navigation";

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
  const compact = ({ id, title }: { id: string; title: string }) => ({ id, title });
  const paths = getLibrary()
    .paths.filter((path) => path.ids.includes(id))
    .map((path) => ({
      id: path.id,
      title: path.title,
      items: path.ids.map((key) => compact(findLesson(key))),
    }));
  if (lesson.order) paths.unshift({ id: "", title: "债券学习路径", items: course.map(compact) });
  if (!paths.length)
    paths.push({
      id: topic,
      title: topics[topic].at(-1) ?? topic,
      items: allLessons.filter((item) => item.topic === topic).map(compact),
    });
  const related = atlas.edges
    .filter((edge) => edge.from === id || edge.to === id)
    .map((edge) => (edge.from === id ? edge.to : edge.from));
  const contents = body.split("\n").map((line, i) =>
    line.startsWith("## ") ? (
      <a key={line} href={`#section-${i + 1}`}>
        {line.slice(3)}
      </a>
    ) : null,
  );
  return (
    <main id="main" className="reader">
      <Navigation id={id} paths={paths} position="side" />
      <article>
        <Navigation id={id} paths={paths} position="compact" />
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
        {lesson.lab && (
          <Link className="try-example" href={`/lab/${lesson.lab}`}>
            在实验室试算 →
          </Link>
        )}
        {lesson.exercise && (
          <details className="exercise">
            <summary>
              <b>随堂自测</b> {lesson.exercise.question}
            </summary>
            <p>{lesson.exercise.answer}</p>
          </details>
        )}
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
          <small>
            {lesson.level} · {lesson.review?.method} · {lesson.review?.date} · 第{" "}
            {lesson.review?.version} 版
          </small>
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
        <Navigation id={id} paths={paths} position="bottom" />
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
