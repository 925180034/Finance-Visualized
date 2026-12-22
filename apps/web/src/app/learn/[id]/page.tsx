import Image from "next/image";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { getLibrary } from "../../../library";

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

export default async function LessonPage({ params }: Props) {
  const { lessons, topics, sources } = getLibrary();
  const lesson = findLesson((await params).id);
  const { id, title, titleEn, summary, topic, diagram, body, related } = lesson;
  const image = diagram && `/diagrams/${diagram.id}.svg`;

  return (
    <>
      <header>
        <nav aria-label="主导航">
          <a href="/" className="brand">
            <Image unoptimized width="34" height="34" src="/icon.svg" alt="" />
            图解金融
            <span lang="en">Finance Visualized</span>
          </a>
          <details>
            <summary>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11" />
              </svg>
              知识目录
            </summary>
            <div className="menu">
              {lessons.map((item) => (
                <a
                  key={item.id}
                  href={`/learn/${item.id}`}
                  aria-current={id === item.id ? "page" : undefined}
                >
                  {item.title}
                </a>
              ))}
            </div>
          </details>
        </nav>
      </header>
      <main>
        <article>
          <p className="trail">{topics[topic].join("　/　")}</p>
          <h1>
            {title}{" "}
            {titleEn && (
              <span className="subtitle" lang="en">
                {titleEn}
              </span>
            )}
          </h1>
          <p className="lead">{summary}</p>
          {diagram && image && (
            <figure>
              <a href={image} target="_blank" rel="noreferrer" aria-label="打开 SVG 原图">
                <Image
                  width={880}
                  height={300}
                  unoptimized
                  loading="eager"
                  className="diagram"
                  src={image}
                  alt={diagram.alt}
                />
              </a>
              <figcaption>
                <span>{diagram.caption}</span>
                <div className="actions">
                  <a href={image} target="_blank" rel="noreferrer">
                    查看原图
                  </a>
                  <a className="download" href={image} download>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
                    </svg>
                    下载 SVG
                  </a>
                </div>
              </figcaption>
            </figure>
          )}
          <Markdown skipHtml>{body}</Markdown>
          <section>
            <h2>参考来源</h2>
            <ol>
              {lesson.sources.map(({ id, locator }) => (
                <li key={`${id}-${locator}`}>
                  <a href={sources[id].url} rel="noreferrer" target="_blank">
                    {sources[id].title} ↗
                  </a>
                  <small>{locator}</small>
                </li>
              ))}
            </ol>
          </section>
          {related.length > 0 && (
            <footer>
              <span>相关知识</span>
              {related.map((id) => (
                <a className="related" href={`/learn/${id}`} key={id}>
                  {findLesson(id).title} →
                </a>
              ))}
            </footer>
          )}
        </article>
      </main>
    </>
  );
}
