import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const cairo = Cairo({ subsets: ["arabic", "latin"] });

export const metadata: Metadata = {
  title: "نظام إدارة حملات التبرعات الذكي",
  description: "Smart Donation Campaign Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} bg-slate-50 flex text-slate-900`}>
        <Sidebar />
        <main className="flex-1 min-h-screen bg-slate-50/50">
          {children}
        </main>
      </body>
    </html>
  );
}
