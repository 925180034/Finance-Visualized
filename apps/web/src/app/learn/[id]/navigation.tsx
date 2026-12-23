"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "../../study/icons";
import { useStudy } from "../../study/store";

type Route = { id: string; title: string; items: { id: string; title: string }[] };
type Props = { id: string; paths: Route[]; position: "side" | "compact" | "bottom" };
function Menu({ id, position, path }: Omit<Props, "paths"> & { path: Route }) {
  const { entries } = useStudy();
  const index = path.items.findIndex((item) => item.id === id);
  const href = (key: string) => `/learn/${key}${path.id ? `?path=${path.id}` : ""}`;
  const prev = path.items[index - 1],
    next = path.items[index + 1];
  if (position === "bottom")
    return (
      <footer>
        {prev ? (
          <Link href={href(prev.id)}>
            <small>上一节</small>
            {prev.title}
          </Link>
        ) : (
          <Link href="/#paths">所有专题</Link>
        )}
        {next ? (
          <Link href={href(next.id)}>
            <small>下一节</small>
            {next.title}
          </Link>
        ) : !path.id ? (
          <Link href="/#yield">试算债券价格</Link>
        ) : (
          <Link href={`/map#${id}`}>探索相关知识</Link>
        )}
      </footer>
    );
  const links = path.items.map((item, i) => (
    <Link key={item.id} href={href(item.id)} aria-current={item.id === id ? "page" : undefined}>
      <span>{String(i + 1).padStart(2, "0")}</span>
      {item.title}
      {entries[item.id]?.done && (
        <span className="learned" role="img" aria-label="已学完">
          <Icon name="check" />
        </span>
      )}
    </Link>
  ));
  if (position === "compact")
    return (
      <details className="compact">
        <summary>
          {path.title} · 第 {index + 1} 节，共 {path.items.length} 节
        </summary>
        {links}
      </details>
    );
  return (
    <nav className="tree" aria-label="学习路径">
      <h2>{path.title}</h2>
      {links}
    </nav>
  );
}
function FromQuery(props: Props) {
  const route = useSearchParams().get("path");
  return <Menu {...props} path={props.paths.find((p) => p.id === route) ?? props.paths[0]} />;
}
export function Navigation(props: Props) {
  return (
    <Suspense fallback={<Menu {...props} path={props.paths[0]} />}>
      <FromQuery {...props} />
    </Suspense>
  );
}
