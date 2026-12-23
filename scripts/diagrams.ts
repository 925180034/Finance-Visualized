import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import { examples } from "../design-system/plots.ts";
import { graphicSchema, graphicTemplate } from "../packages/knowledge/graphic.ts";
import { checkSvg, renderSvg } from "./svg.ts";

const check = process.argv.includes("--check");
const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const {
  colors,
  night,
}: Record<string, Record<string, string>> = parse(read("DESIGN.md").split("---")[1]);
const target = "apps/web/public/diagrams";
function collection(dir: string): Record<string, string> {
  const root = `design-system/${dir}`;
  return Object.fromEntries(
    readdirSync(root)
      .filter((file) => file.endsWith(".svg"))
      .map((file) => [file.slice(0, -4), read(`${root}/${file}`)]),
  );
}
const symbols = collection("symbols"),
  templates = collection("templates");
for (const file of readdirSync("design-system/templates").filter((name) =>
  name.endsWith(".json"),
)) {
  const key = file.slice(0, -5);
  if (Object.hasOwn(templates, key)) throw new Error(`图解源重复：${key}`);
  const spec = graphicSchema.parse(JSON.parse(read(`design-system/templates/${file}`)));
  templates[key] = graphicTemplate(spec);
}
const files = new Map<string, string>();
const vars = (palette: Record<string, string>) =>
  Object.entries(palette)
    .map(([key, value]) => {
      if (!/^[a-z][a-z0-9-]*$/.test(key) || !/^#[0-9a-f]{6}$/.test(value))
        throw new Error(`请检查颜色 ${key}`);
      return `  --${key}: ${value};`;
    })
    .join("\n");
files.set(
  "apps/web/src/app/palette.css",
  `/* 从 DESIGN.md 生成，执行 npm run diagrams 更新。 */\n:root {\n${vars(colors)}\n}\n:root[data-theme="dark"] {\n${vars(night)}\n}\n`,
);
function add(path: string, template: string, icon = false, palette = colors) {
  try {
    const svg = renderSvg(template, palette, symbols);
    checkSvg(svg, icon);
    files.set(path, svg);
  } catch (error) {
    throw new Error(`${path}：${error}`, { cause: error });
  }
}
for (const [id, template] of Object.entries(examples))
  add(`design-system/examples/${id}.svg`, template);
const dark = { ...colors, ...night };
for (const [id, template] of Object.entries(templates)) {
  add(`${target}/${id}.svg`, template);
  add(`${target}/night/${id}.svg`, template, false, dark);
}
add("apps/web/src/app/icon.svg", read("design-system/brand/icon.svg"), true);
add("apps/web/public/bond.svg", read("design-system/brand/bond.svg"));
for (const name of ["left", "right", "study"])
  add(`apps/web/public/${name}.svg`, read(`design-system/brand/${name}.svg`));
if (!check) {
  mkdirSync("design-system/examples", { recursive: true });
  mkdirSync(target, { recursive: true });
  mkdirSync(`${target}/night`, { recursive: true });
  mkdirSync("apps/web/public/symbols", { recursive: true });
}
for (const [name, fragment] of Object.entries(symbols)) {
  if (["dots", "arrow", "cash"].includes(name)) continue;
  add(
    `apps/web/public/symbols/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 80 80"><title>${name}</title>${fragment}</svg>\n`,
    true,
  );
}
for (const folder of [target, `${target}/night`])
  for (const file of readdirSync(folder)) {
    if (file.endsWith(".svg") && !files.has(`${folder}/${file}`))
      throw new Error(`${file} 缺少对应的源模板`);
  }
for (const [path, content] of files) {
  if (existsSync(path) && read(path) === content) continue;
  if (check) throw new Error(`${path} 与源文件不同步，请执行 npm run diagrams`);
  writeFileSync(path, content);
}
console.log(
  `已${check ? "检查" : "生成"} ${Object.keys(templates).length} 张图解、品牌图和网站配色。`,
);
