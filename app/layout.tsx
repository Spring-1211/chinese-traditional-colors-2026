import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "中国传统色",
  description: "浏览、收藏、复制和整理中国传统色的精美色谱工具。"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
