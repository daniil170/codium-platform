import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CodiBotAssistantWidget } from "@/components/robot/CodiBotAssistantWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Codium School",
  description:
    "Интерактивная онлайн-школа и собственная платформа по промпт-инжинирингу, ИИ и программированию для учеников 4–6 классов.",
  icons: {
    icon: "/avatar.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <CodiBotAssistantWidget />
      </body>
    </html>
  );
}
