import type { Atlas, Edge } from "@finance-visualized/knowledge/atlas";

type Node = Atlas["nodes"][number];
type Props = { atlas: Atlas; selected: string; edges: Edge[]; vertical?: boolean };

// 先按学习方向与领域计算坐标，再将窄屏的学习方向转为从上往下。
export default function Network({ atlas, selected, edges, vertical = false }: Props) {
  const step = vertical ? 94 : 190,
    lane = vertical ? 120 : 118,
    margin = vertical ? 38 : 104;
  const width = vertical ? 104 : 136,
    height = vertical ? 42 : 48;
  const halfStep = (vertical ? height : width) / 2,
    halfLane = (vertical ? width : height) / 2;
  const flow = ({ col }: Node) => margin + (col + 0.5) * step;
  const band = ({ row }: Node) => (row + 0.5) * lane;
  const xy = (s: number, l: number) => (vertical ? [l, s] : [s, l]);
  const point = (s: number, l: number) => xy(s, l).join(" ");
  const [w, h] = xy(margin + atlas.cols * step, atlas.rows * lane);
  const byId = new Map(atlas.nodes.map((node) => [node.id, node]));
  const marker = vertical ? "downstream" : "forward";

  function path(a: Node, b: Node, arrow: boolean) {
    const s = flow(a),
      l = band(a),
      t = flow(b),
      r = band(b);
    const dir = Math.sign(t - s),
      side = Math.sign(r - l);
    const gap = arrow ? 3 : 0;
    if (s === t) return `M${point(s, l + side * halfLane)} L${point(t, r - side * halfLane)}`;
    if (l !== r) {
      // 同行已有直连知识点时，从侧边离开，避免箭头穿过它。
      if (atlas.nodes.some((node) => node.row === a.row && node.col === b.col)) {
        return `M${point(s, l + side * halfLane)} Q${point(s, r)} ${point(t - dir * (halfStep + gap), r)}`;
      }
      const end = r - side * (halfLane + gap);
      return `M${point(s + dir * halfStep, l)} Q${point(t, l)} ${point(t, end)}`;
    }
    if (Math.abs(s - t) > step) {
      const y = l + lane * (vertical ? 0.49 : 0.38),
        x = s + dir * halfStep * 0.55,
        z = t - dir * halfStep * 0.55;
      return [
        `M${point(x, l + halfLane)}`,
        `Q${point(x, y)} ${point(x + dir * 14, y)}`,
        `L${point(z - dir * 14, y)}`,
        `Q${point(z, y)} ${point(z, r + halfLane + gap)}`,
      ].join(" ");
    }
    return `M${point(s + dir * halfStep, l)} L${point(t - dir * (halfStep + gap), r)}`;
  }

  return (
    <svg
      className={vertical ? "network portrait" : "network landscape"}
      viewBox={`0 0 ${w} ${h}`}
      style={{ minWidth: w * (vertical ? 0.79 : 0.73) }}
      aria-label="选择知识点查看讲解和关联"
    >
      <title>金融知识关系图</title>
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
      {atlas.domains.map(({ label, row, height: rows }) => {
        const [x, y] = xy(margin / 2, (row + rows / 2) * lane);
        return (
          <g key={label}>
            {row > 0 && (
              <path
                d={`M${point(0, lane * row)} L${point(step * atlas.cols + margin, lane * row)}`}
                stroke="var(--rule)"
              />
            )}
            <text x={x} y={y + 5} fill="var(--muted)">
              {label}
            </text>
          </g>
        );
      })}
      {edges.map(({ from, to, kind }) => {
        const a = byId.get(from),
          b = byId.get(to);
        if (!a || !b) return null;
        const arrow = kind === "prerequisite";
        return (
          <path
            key={`${from}:${to}`}
            className={arrow ? "prerequisite" : "related-link"}
            opacity={from === selected || to === selected ? 1 : 0.65}
            d={path(a, b, arrow)}
            markerEnd={arrow ? `url(#${marker})` : undefined}
          />
        );
      })}
      {atlas.nodes.map((node) => {
        const [x, y] = xy(flow(node), band(node));
        const size = vertical ? 14 : 17;
        const length = node.title.length * size > width - 12 ? width - 12 : undefined;
        return (
          <a
            key={node.id}
            href={`#${node.id}`}
            aria-label={node.title}
            aria-current={selected === node.id ? "location" : undefined}
          >
            <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx="8" />
            <text
              x={x}
              y={y + size * 0.35}
              fontSize={size}
              textLength={length}
              lengthAdjust="spacingAndGlyphs"
            >
              {node.title}
            </text>
          </a>
        );
      })}
    </svg>
  );
}
