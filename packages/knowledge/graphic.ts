import { z } from "zod";

const label = z.string().trim().min(1).max(11);
const item = z.strictObject({ label, value: label, symbol: z.string().regex(/^[a-z][a-z0-9-]*$/) });
export const graphicSchema = z.strictObject({
  type: z.enum([
    "timeline",
    "flow",
    "cycle",
    "cause",
    "lifecycle",
    "tree",
    "compare",
    "split",
    "multiply",
    "divide",
    "balance",
  ]),
  caption: z.string().trim().min(1).max(28),
  alt: z.string().trim().min(1),
  items: z.tuple([item, item, item]),
});
type Graphic = z.infer<typeof graphicSchema>;
export function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function panel(title: string, description: string, defs: string, content: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="300" viewBox="0 0 880 300" role="img" aria-labelledby="title desc">
  <title id="title">${escapeText(title)}</title>
  <desc id="desc">${escapeText(description)}</desc>
  <defs>${defs}</defs>
  <rect width="880" height="300" fill="{{mist}}"/>
  <g font-family="system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif" text-anchor="middle" fill="{{ink}}">
    <text x="440" y="42" font-size="23" font-weight="600">${escapeText(title)}</text>
    ${content}
  </g>
</svg>\n`;
}

export function graphicTemplate({ type, caption, alt, items }: Graphic) {
  const symbols = new Set(items.map((it) => (it.symbol === "coin" ? "cash" : it.symbol)));
  const defs = Array.from(symbols, (id) => `{{@${id}}}`).join("\n    ");
  const drawing: string[] = [];
  const line = (d: string) =>
    drawing.push(
      `<path d="${d}" fill="none" stroke="{{blue}}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
    );
  const text = (x: number, y: number, t: string, size: number, color: string, bold = false) =>
    drawing.push(
      `<text x="${x}" y="${y}" font-size="${Math.min(size, Math.floor(224 / t.length))}" font-weight="${bold ? 700 : 500}" fill="{{${color}}}">${escapeText(t)}</text>`,
    );
  const card = (x: number, y: number, w: number, h: number, highlight: boolean) =>
    drawing.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="{{${highlight ? "sand" : "white"}}}" stroke="{{${highlight ? "faint" : "edge"}}}" stroke-width="1.6"/>`,
    );
  const icon = (i: number, x: number, y: number, scale = 1) =>
    drawing.push(
      `<use href="#${items[i].symbol}" transform="translate(${x} ${y}) scale(${scale})"/>`,
    );
  const row = (i: number, x: number, y: number, w: number, accent: boolean) => {
    card(x, y, w, 86, accent);
    icon(i, x + 52, y + 44, 0.86);
    text(x + w / 2 + 35, y + 33, items[i].label, 20, "muted");
    text(x + w / 2 + 35, y + 66, items[i].value, 25, accent ? "gold" : "primary", true);
  };
  if (type === "tree" || type === "split") {
    const tree = type === "tree";
    row(tree ? 0 : 2, tree ? 50 : 510, 127, 320, true);
    row(tree ? 1 : 0, tree ? 510 : 50, 70, 320, false);
    row(tree ? 2 : 1, tree ? 510 : 50, 183, 320, false);
    line(tree ? "M370 170H440V113H510M440 170V226H510" : "M370 113H440V226H370M440 170H510");
  } else {
    const time = type === "timeline" || type === "lifecycle";
    const op = ({ multiply: "×", divide: "÷", balance: "−" } as Record<string, string>)[type];
    if (time) line("M55 166H829l-12-8m12 8-12 8");
    for (const [i, { label, value }] of items.entries()) {
      const x = 157 + i * 283;
      const highlight = i === 2;
      if (op || type === "compare") card(x - 115, 70, 230, 194, highlight);
      if (time)
        drawing.push(
          `<circle cx="${x}" cy="166" r="7" stroke="{{primary}}" stroke-width="3" fill="{{${highlight ? "amber" : "white"}}}"/>`,
        );
      if (i < 2) {
        if (op) text(x + 141, 180, i === 1 ? "=" : op, 34, "blue", true);
        else if (!time && type !== "compare") line(`M${x + 77} 116h129l-10-8m10 8-10 8`);
      }
      icon(i, x, time ? 104 : 116, time ? 1 : 0.96);
      text(x, time ? 211 : 188, label, 22, "muted");
      text(x, time ? 253 : 231, value, 29, highlight ? "gold" : "primary", true);
    }
    if (type === "cycle") line("M723 246V271H157V246l-8 9m8-9 8 9");
  }
  return panel(caption, alt, defs, drawing.join("\n    "));
}
