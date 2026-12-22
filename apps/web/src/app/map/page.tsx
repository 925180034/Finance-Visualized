import { getLibrary } from "../../library";
import Explorer from "./explorer";
import "./map.css";

export const metadata = {
  title: "知识全景",
  description: "按领域和专题浏览金融知识，沿着前置关系和相关概念探索图解。",
};

export default function MapPage() {
  const { atlas, lessons } = getLibrary();
  const topics = new Set(lessons.map((lesson) => lesson.topic));
  return (
    <main id="main" className="atlas">
      <div className="atlas-heading">
        <h1>金融知识全景</h1>
        <p>
          {atlas.domains.length} 个领域　·　{topics.size} 个专题　·　{atlas.nodes.length} 个知识点
        </p>
      </div>
      <Explorer atlas={atlas} />
    </main>
  );
}
