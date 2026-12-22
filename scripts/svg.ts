import { SaxesParser } from "saxes";

const elements = new Set(
  "svg defs desc title g text tspan style path line polyline polygon circle ellipse rect use pattern marker linearGradient radialGradient stop clipPath mask".split(
    " ",
  ),
);

export function renderSvg(
  template: string,
  colors: Record<string, string>,
  symbols: Record<string, string>,
) {
  const svg = template
    .replace(/\{\{@([\w-]+)\}\}/g, (_, name) => {
      if (!Object.hasOwn(symbols, name)) throw new Error(`未定义图形 ${name}`);
      return symbols[name].trim();
    })
    .replace(/\{\{([\w-]+)\}\}/g, (_, name) => {
      if (!Object.hasOwn(colors, name) || !/^#[0-9a-f]{6}$/i.test(colors[name]))
        throw new Error(`无效色值 ${name}`);
      return colors[name];
    });
  if (svg.includes("{{")) throw new Error("有未替换的模板字段");
  return svg;
}

// 拦截仓库中常见的绘图错误，图稿仍需人工审核。
export function checkSvg(svg: string, icon = false) {
  const ids = new Set<string>(),
    refs = new Set<string>();
  const parser = new SaxesParser();
  let root = false,
    title = "",
    desc = "",
    tag = "";
  parser.on("doctype", () => {
    throw new Error("禁止使用 DOCTYPE");
  });
  parser.on("processinginstruction", () => {
    throw new Error("禁止外部处理指令");
  });
  parser.on("opentag", ({ name, attributes: a }) => {
    tag = name;
    if (!root) {
      if (name !== "svg" || !a.viewBox || a.xmlns !== "http://www.w3.org/2000/svg")
        throw new Error("SVG 需要命名空间和 viewBox");
      root = true;
    }
    if (!elements.has(name)) throw new Error(`未支持的图形元素 ${name}`);
    if (a.id) {
      if (ids.has(a.id)) throw new Error(`重复 ID ${a.id}`);
      ids.add(a.id);
    }
    for (const [key, value] of Object.entries(a)) {
      if (/^on/i.test(key)) throw new Error("禁止事件处理器");
      if (key.endsWith("href")) {
        if (!value.startsWith("#")) throw new Error("图解只能引用内部元素");
        refs.add(value.slice(1));
      }
    }
    if (a["aria-labelledby"]) for (const ref of a["aria-labelledby"].split(/\s+/)) refs.add(ref);
  });
  parser.on("text", (s) => {
    if (tag === "title") title += s;
    if (tag === "desc") desc += s;
  });
  parser.on("closetag", () => {
    tag = "";
  });
  parser.write(svg).close();
  if (!title.trim() || (!icon && !desc.trim())) throw new Error("缺少图题或描述");
  if (/@import|url\(\s*[^#]/i.test(svg)) throw new Error("发现外部资源");
  for (const match of svg.matchAll(/url\(#([^)]+)\)/g)) refs.add(match[1]);
  for (const ref of refs) if (!ids.has(ref)) throw new Error(`无效的内部引用 #${ref}`);
}
