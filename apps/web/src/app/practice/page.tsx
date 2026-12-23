import { getLibrary } from "../../library";
import Hub from "./hub";
import "./practice.css";
export const metadata = { title: "练习与错题" };
export default function Practice() {
  const { questions, paths } = getLibrary();
  return (
    <main id="main" className="practice">
      <Hub bank={questions} paths={paths} />
    </main>
  );
}
