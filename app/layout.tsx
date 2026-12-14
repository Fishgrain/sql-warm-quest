import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SQL 暖暖闯关｜零基础互动学习",
  description: "在温暖的互动练习中学习 SQL 查询、视图、更新与 T-SQL。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
