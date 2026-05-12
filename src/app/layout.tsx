import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "留言墙",
  description: "一个基于 Next.js + Supabase 的留言墙应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
