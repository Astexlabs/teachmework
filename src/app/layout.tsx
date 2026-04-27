import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "TeachMeWork",
  description: "Learn important skills by doing",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("h-full antialiased", manrope.variable, "font-sans")}>
      <body className="min-h-full flex flex-col bg-zinc-50">{children}</body>
    </html>
  );
}
