import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, JetBrains_Mono, Onest } from "next/font/google";
import "./globals.css";
import { CodiBotAssistantWidget } from "@/components/robot/CodiBotAssistantWidget";
import { PwaManager } from "@/components/PwaManager";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";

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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFBF7" },
    { media: "(prefers-color-scheme: dark)", color: "#09090B" },
  ],
};

export const metadata: Metadata = {
  title: "Codium School",
  applicationName: "Codium School",
  description:
    "Интерактивная онлайн-школа и собственная платформа по промпт-инжинирингу, ИИ и программированию для учеников 4–6 классов.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Codium School",
  },
  formatDetection: {
    telephone: false,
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
          <PwaManager />
          <CookieConsentBanner />
        </div>
      </body>
    </html>
  );
}
