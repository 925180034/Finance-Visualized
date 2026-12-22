import type { Lesson } from "./index.ts";

export type Branch = { label: string; children: Branch[]; ids: string[] };
export type Edge = { from: string; to: string; kind: "prerequisite" | "related"; cross: boolean };

export function buildAtlas(lessons: Lesson[], topics: Record<string, string[]>) {
  const byId = new Map(lessons.map((item) => [item.id, item]));
  const tree: Branch[] = [];
  const edges: Edge[] = [];
  const levels = new Map<string, number>();
  const visiting = new Set<string>();
  function depth(id: string): number {
    if (visiting.has(id)) throw new Error(`前置知识形成循环：${[...visiting, id].join(" → ")}`);
    const previous = levels.get(id);
    if (previous !== undefined) return previous;
    const lesson = byId.get(id);
    if (!lesson) throw new Error(`未知前置知识 ${id}`);
    visiting.add(id);
    const value = Math.max(0, ...lesson.prerequisites.map((parent) => depth(parent) + 1));
    visiting.delete(id);
    levels.set(id, value);
    return value;
  }
  // 一对节点只连一次。前置关系优先，普通关联可以从任意一端声明。
  const pairs = new Set<string>();
  function connect(from: string, to: string, kind: Edge["kind"]) {
    const key = [from, to].sort().join(":");
    if (pairs.has(key)) return;
    pairs.add(key);
    edges.push({ from, to, kind, cross: byId.get(from)?.topic !== byId.get(to)?.topic });
  }
  for (const { id, prerequisites } of lessons) {
    depth(id);
    for (const parent of prerequisites) connect(parent, id, "prerequisite");
  }
  for (const { id, related } of lessons) for (const other of related) connect(id, other, "related");

  // 按领域分行，前置层级分列。同一格的多个知识点分别占用一行。
  const slots = new Map<string, number>();
  const heights = new Map<string, number>();
  const nodes = lessons.map(({ id, topic, title, titleEn, summary }) => {
    const path = topics[topic];
    let current = tree;
    for (const [i, label] of path.entries()) {
      let branch = current.find((b) => b.label === label);
      if (!branch) {
        branch = { label, children: [], ids: [] };
        current.push(branch);
      }
      if (i === path.length - 1) branch.ids.push(id);
      current = branch.children;
    }
    const col = depth(id);
    const key = JSON.stringify([path[0], col]);
    const offset = slots.get(key) ?? 0;
    slots.set(key, offset + 1);
    heights.set(path[0], Math.max(heights.get(path[0]) ?? 0, offset + 1));
    return { id, path, title, titleEn, summary, col, offset };
  });
  function sortEntries(branches: Branch[]) {
    for (const branch of branches) {
      branch.ids.sort((a, b) => depth(a) - depth(b));
      sortEntries(branch.children);
    }
  }
  sortEntries(tree);
  const order = [...new Set(Object.values(topics).map((path) => path[0]))];
  tree.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
  let rows = 0;
  const domains = tree.map(({ label }) => {
    const row = rows;
    const height = heights.get(label) ?? 1;
    rows += height;
    return { label, row, height };
  });
  return {
    tree,
    domains,
    rows,
    cols: Math.max(...levels.values()) + 1,
    edges,
    nodes: nodes.map(({ offset, ...node }) => ({
      ...node,
      row: offset + (domains.find((d) => d.label === node.path[0])?.row ?? 0),
    })),
  };
}
export type Atlas = ReturnType<typeof buildAtlas>;
