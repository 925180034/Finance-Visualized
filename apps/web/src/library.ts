import { resolve } from "node:path";
import { readLibrary } from "@finance-visualized/knowledge";
import { cache } from "react";

// Next.js 由 npm workspace 在 apps/web 中运行。
export const getLibrary = cache(() => {
  const library = readLibrary(resolve("../../content"), resolve("public/diagrams"));
  const course = library.lessons.filter((l) => l.order !== undefined);
  return { ...library, course };
});
