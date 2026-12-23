import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/noto-serif-sc/chinese-simplified-700.css";
import { getLibrary } from "../library";
import BackToTop from "./back-to-top";
import Header from "./header";
import "./globals.css";
import "./reading-controls.css";
import "./study/controls.css";

export const metadata: Metadata = {
  title: { default: "图解金融 · 用图解，读懂金融", template: "%s · 图解金融" },
  description: "用可视化图解和有据可查的案例学习金融知识。",
};

export default function Layout({ children }: { children: ReactNode }) {
  const { lessons, topics } = getLibrary();
  const index = lessons.map(({ id, title, titleEn, summary, body, aliases, topic, diagram }) => ({
    id,
    title,
    titleEn,
    terms: [title, titleEn ?? "", ...(aliases ?? [])].map((x) => x.toLowerCase()),
    description: [
      title,
      titleEn,
      ...(aliases ?? []),
      summary,
      body.replace(/^#{1,6} +/gm, "").replaceAll("**", ""),
      ...topics[topic],
      diagram?.caption,
    ].join("\n"),
  }));
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* 在首次绘制前恢复主题，避免深色阅读时刷新闪白。 */}
        <script>{`try{if(localStorage.getItem("finance-mode")==="dark")document.documentElement.dataset.theme="dark"}catch{}`}</script>
      </head>
      <body>
        <a className="skip" href="#main">
          跳到正文
        </a>
        <Header index={index} />
        {children}
        <div className="site-end">
          <div>
            图解金融 <span>案例仅供学习，计算结果基于页面列出的假设。</span>
            <a
              href="https://github.com/925180034/Finance-Visualized"
              rel="noreferrer"
              target="_blank"
            >
              GitHub ↗
            </a>
          </div>
        </div>
        <BackToTop />
      </body>
    </html>
  );
}
