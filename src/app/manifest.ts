import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Codium School — ИИ и программирование",
    short_name: "Codium School",
    description:
      "Онлайн-школа ИИ, промпт-инжиниринга и программирования для учеников 4–6 классов.",
    id: "/",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#FFFBF7",
    theme_color: "#F97316",
    lang: "ru",
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Личный кабинет",
        short_name: "Кабинет",
        description: "Открыть учебный кабинет Codium",
        url: "/app",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Уроки и конспекты",
        short_name: "Уроки",
        description: "Перейти к карте уроков",
        url: "/app/lessons",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Песочница и код",
        short_name: "Песочница",
        description: "Открыть редактор HTML/CSS/JS и AI-песочницу",
        url: "/app/workspace",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Мессенджер",
        short_name: "Чаты",
        description: "Открыть сообщения с преподавателем",
        url: "/app/messages",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
