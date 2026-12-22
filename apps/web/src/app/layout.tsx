import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/noto-serif-sc/chinese-simplified-700.css";
import { getLibrary } from "../library";
import Header from "./header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "图解金融 · 债券入门", template: "%s · 图解金融" },
  description: "用可视化图解和有据可查的案例学习金融知识。",
};

export default function Layout({ children }: { children: ReactNode }) {
  const index = getLibrary().lessons.map(({ id, title, titleEn, summary, body }) => ({
    id,
    title,
    titleEn,
    keywords: [title, titleEn, summary, body].join(" ").toLowerCase(),
  }));
  return (
    <html lang="zh-CN">
      <body>
        <a className="skip" href="#main">
          跳到正文
        </a>
        <Header index={index} />
        {children}
      </body>
    </html>
  );
}
