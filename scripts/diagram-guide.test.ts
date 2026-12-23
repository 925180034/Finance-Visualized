import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { guides } from "../apps/web/src/app/diagram-guide.ts";

test("逐步读图的区域在画布内，日夜图解使用相同标题、说明与坐标系", () => {
  const base = new URL("../apps/web/public/diagrams/", import.meta.url);
  for (const [id, spots] of Object.entries(guides)) {
    const read = (prefix: string) => readFileSync(new URL(`${prefix}${id}.svg`, base), "utf8");
    const light = read("");
    const dark = read("night/");
    const info = /<title\b[^>]*>.*?<\/title>\s*<desc\b[^>]*>.*?<\/desc>/s;
    assert.match(light, info, id);
    assert.equal(dark.match(info)?.[0], light.match(info)?.[0], id);
    for (const svg of [light, dark]) assert.match(svg, /viewBox="0 0 880 300"/, id);
    assert.ok(spots.length > 0, id);
    assert.equal(new Set(spots.map((s) => s.text.trim())).size, spots.length, id);
    for (const { x, y, w, h, text } of spots) {
      assert.ok(
        text.trim() && x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 880 && y + h <= 300,
        id,
      );
    }
  }
});
