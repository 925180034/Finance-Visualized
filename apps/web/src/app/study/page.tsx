import { getLibrary } from "../../library";
import Desk from "./desk";
import "./study.css";

export const metadata = { title: "我的学习" };
export default function StudyPage() {
  const { paths, lessons, questions } = getLibrary();
  const titles = lessons.map(({ id, title, diagram }) => ({
    id,
    title,
    chart: diagram?.caption,
    correct: questions.find((q) => q.id === id)?.correct,
  }));
  return (
    <main id="main" className="study">
      <Desk lessons={titles} paths={paths} />
    </main>
  );
}
