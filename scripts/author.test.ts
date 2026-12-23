import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { parseLesson } from "@finance-visualized/knowledge";

test("在临时目录演练创作、驳回旧预览、发布与防覆盖", (t) => {
  const root = mkdtempSync(join(tmpdir(), "fv-drafts-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = (name: string) => join(root, name);
  for (const folder of ["content", "design-system/templates", "apps/web/public/diagrams"])
    mkdirSync(dir(folder), { recursive: true });
  for (const name of ["DESIGN.md", "design-system/symbols"])
    cpSync(name, dir(name), { recursive: true });
  const catalog = {
    start: "stock",
    topics: { stocks: ["金融工具", "股票"] },
    sources: { "sec-stocks": { title: "公开来源", url: "https://example.org" } },
  };
  const saveCatalog = () => writeFileSync(dir("content/catalog.json"), JSON.stringify(catalog));
  saveCatalog();
  function run(action: string, ok = true) {
    const output = spawnSync(process.execPath, [resolve("scripts/author.ts"), action, "stock"], {
      cwd: root,
      encoding: "utf8",
    });
    assert.equal(output.status, ok ? 0 : 1, output.stderr);
  }
  run("init");
  assert.ok(existsSync(dir("drafts/stock.prompt.md")));
  const lesson = parseLesson(readFileSync("content/stocks/stock.md", "utf8"));
  lesson.related = [];
  if (!lesson.review) throw new Error("缺少复核记录");
  const graphic = JSON.parse(readFileSync("design-system/templates/stock.json", "utf8"));
  const save = () => writeFileSync(dir("drafts/stock.json"), JSON.stringify({ lesson, graphic }));
  lesson.review.status = "待复核";
  save();
  run("review");
  run("publish", false);
  lesson.review.status = "已复核";
  save();
  run("review");
  lesson.body += "\n新的改动";
  save();
  run("publish", false);
  run("review");
  catalog.sources["sec-stocks"].url = "https://example.org/edition";
  saveCatalog();
  run("publish", false);
  assert.equal(existsSync(dir("content/stocks/stock.md")), false);
  run("review");
  run("publish");
  assert.equal(
    readFileSync(dir("apps/web/public/diagrams/stock.svg"), "utf8"),
    readFileSync(dir("drafts/stock.svg"), "utf8"),
  );
  assert.equal(parseLesson(readFileSync(dir("content/stocks/stock.md"), "utf8")).body, lesson.body);
  run("publish", false);
});
