import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSvg, renderSvg } from "./svg.ts";

const shell = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><title>金额</title><desc>现金流</desc>${content}</svg>`;
test("内嵌符号与颜色可离线复用", () => {
  const source = shell('<defs>{{@note}}</defs><use href="#note"/>');
  const svg = renderSvg(source, { ink: "#103267" }, { note: '<g id="note" fill="{{ink}}"/>' });
  assert.match(svg, /#103267/);
  checkSvg(svg);
  assert.throws(() => renderSvg(source, {}, {}), /未定义图形/);
  assert.throws(() => renderSvg(source, {}, { note: "{{unknown}}" }), /无效色值/);
});
test("图解检查拦截错误标记、失效引用和主动内容", () => {
  for (const raw of [
    "<path>",
    '<use href="#gone"/>',
    '<g id="x"/><g id="x"/>',
    "<script/>",
    '<g onclick="x"/>',
    '<use href="https://example.org/x"/>',
  ])
    assert.throws(() => checkSvg(shell(raw)));
});
