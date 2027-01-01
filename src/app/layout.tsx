import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, JetBrains_Mono, Onest } from "next/font/google";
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

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic"],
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
      className={`${geistSans.variable} ${geistMono.variable} ${onest.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <div className="no-print">
          <Suspense fallback={null}>
            <CodiBotAssistantWidget />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
