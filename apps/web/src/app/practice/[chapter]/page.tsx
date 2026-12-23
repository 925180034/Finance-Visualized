import { notFound } from "next/navigation";
import { getLibrary } from "../../../library";
import Session from "../session";
import "../practice.css";

type Props = { params: Promise<{ chapter: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return [...getLibrary().paths.map(({ id }) => ({ chapter: id })), { chapter: "mistakes" }];
}
function chapterData(name: string) {
  const { questions, paths } = getLibrary();
  if (name === "mistakes") return { title: "错题重练", bank: questions };
  const route = paths.find((p) => p.id === name) ?? notFound();
  return {
    title: route.title,
    bank: route.ids.map((id) => questions.find((q) => q.id === id) ?? notFound()),
  };
}
export async function generateMetadata({ params }: Props) {
  const { title } = chapterData((await params).chapter);
  return { title: `${title} · 章节练习` };
}
export default async function Chapter({ params }: Props) {
  const { chapter } = await params;
  const { title, bank } = chapterData(chapter);
  return (
    <main id="main" className="practice session">
      <Session key={chapter} name={chapter} title={title} bank={bank} />
    </main>
  );
}
