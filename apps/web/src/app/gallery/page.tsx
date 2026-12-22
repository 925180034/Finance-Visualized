import Link from "next/link";
import { getLibrary } from "../../library";
import { Figure } from "../figure";

export const metadata = { title: "图解图库" };
export default function Gallery() {
  return (
    <main id="main" className="gallery">
      <h1>图解图库</h1>
      {getLibrary().lessons.map(
        ({ diagram, id, title }) =>
          diagram && (
            <section key={id}>
              <div className="heading">
                <h2>{title}</h2>
                <Link href={`/learn/${id}`}>阅读讲解</Link>
              </div>
              <Figure diagram={diagram} />
            </section>
          ),
      )}
    </main>
  );
}
