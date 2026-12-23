import type { Atlas, Edge } from "@finance-visualized/knowledge/atlas";

type Props = { atlas: Atlas; selected: string; edges: Edge[]; vertical?: boolean };

// 只画所选知识点的一跳关系，避免在手机上缩小整张图。
export default function Network({ atlas, selected, edges, vertical = false }: Props) {
  const nodes = new Map(atlas.nodes.map((node) => [node.id, node]));
  const focus = edges.filter((e) => e.from === selected || e.to === selected);
  const left: Edge[] = [],
    right: Edge[] = [];
  for (const edge of focus) {
    if (vertical || (edge.kind === "prerequisite" && edge.from === selected)) right.push(edge);
    else if (edge.kind === "prerequisite") left.push(edge);
    else (left.length <= right.length ? left : right).push(edge);
  }
  const w = vertical ? 360 : 840;
  const h = Math.max(vertical ? 208 : 305, Math.max(left.length, right.length) * 72 + 42);
  const mid = vertical ? 80 : 420;
  const width = vertical ? 136 : 204;
  const marker = vertical ? "narrowArrow" : "wideArrow";
  function box(id: string, x: number, y: number) {
    const node = nodes.get(id);
    if (!node) return null;
    const size = Math.min(vertical ? 15 : 18, (width - 10) / node.title.length);
    return (
      <a
        key={id}
        href={`#${id}`}
        aria-label={node.title}
        aria-current={id === selected ? "location" : undefined}
      >
        <rect x={x - width / 2} y={y - 24} width={width} height="48" rx="8" />
        <text x={x} y={y + size * 0.34} fontSize={size}>
          {node.title}
        </text>
      </a>
    );
  }
  function side(items: Edge[], dir: number) {
    const x = dir === 1 ? w - (vertical ? 80 : 143) : 143;
    return items.map((edge, i) => {
      const y = h / 2 + 72 * (i - (items.length - 1) / 2);
      const fromSelected = edge.from === selected;
      const other = fromSelected ? edge.to : edge.from;
      const arrow = edge.kind === "prerequisite";
      const toX = x - dir * (width / 2 + 2);
      const fromX = mid + dir * (width / 2 + 2);
      const control = (fromX + toX) / 2;
      const curve = fromSelected
        ? `M${fromX} ${h / 2}C${control} ${h / 2} ${control} ${y} ${toX} ${y}`
        : `M${toX} ${y}C${control} ${y} ${control} ${h / 2} ${fromX} ${h / 2}`;
      return (
        <g key={other}>
          <path
            className={arrow ? "prerequisite" : "related-link"}
            d={curve}
            markerEnd={arrow ? `url(#${marker})` : undefined}
          />
          {box(other, x, y)}
        </g>
      );
    });
  }
  return (
    <svg
      className={vertical ? "network portrait" : "network landscape"}
      viewBox={`0 0 ${w} ${h}`}
      aria-label="选择相邻知识点，更新关系图"
    >
      <title>{`与${nodes.get(selected)?.title}直接相连的知识`}</title>
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M0 0 10 5 0 10Z" fill="var(--blue)" />
        </marker>
      </defs>
      {side(left, -1)}
      {side(right, 1)}
      {box(selected, focus.length ? mid : w / 2, h / 2)}
    </svg>
  );
}
