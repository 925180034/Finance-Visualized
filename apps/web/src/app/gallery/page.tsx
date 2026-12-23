import { getLibrary } from "../../library";
import Collection from "./collection";
import "./gallery.css";

export const metadata = { title: "图解图库" };
export default function Gallery() {
  const { paths, lessons } = getLibrary();
  const firstIds = [
    "bond-cash-flows",
    "compound-interest",
    "stock",
    "mutual-fund",
    "purchasing-power",
    "credit-risk",
  ];
  const order = new Map(firstIds.map((id, i) => [id, i]));
  const items = [...lessons]
    .sort((a, b) => (order.get(a.id) ?? firstIds.length) - (order.get(b.id) ?? firstIds.length))
    .flatMap(({ id, title, diagram }) => (diagram ? [{ id, title, diagram }] : []));
  return (
    <main id="main" className="gallery collection">
      <h1>图解图库</h1>
      <Collection paths={paths} items={items} />
    </main>
  );
}
