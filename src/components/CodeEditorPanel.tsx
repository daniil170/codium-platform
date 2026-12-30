"use client";

import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";

export type CodeFileTab = "html" | "css" | "js";

export interface CodeTemplate {
  id: string;
  label: string;
  html: string;
  css: string;
  js: string;
}

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: "card",
    label: "Сайт-визитка",
    html: `<div class="card">
  <h2>Привет! Я юный разработчик</h2>
  <p>Люблю космос, роботов и создавать сайты.</p>
  <button id="hello-btn">Поздороваться</button>
</div>`,
    css: `body {
  font-family: sans-serif;
  background: #fff7ed;
  padding: 24px;
}

.card {
  background: #ffffff;
  border-radius: 18px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.12);
}

h2 {
  color: #f97316;
  margin-top: 0;
}

button {
  background: #f97316;
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: bold;
  cursor: pointer;
}`,
    js: `const btn = document.getElementById("hello-btn");
btn?.addEventListener("click", () => {
  alert("Добро пожаловать на мой сайт!");
});`,
  },
  {
    id: "clicker",
    label: "Мини-кликер",
    html: `<div class="arena">
  <h2>Кликер звёзд</h2>
  <p id="score">Очки: 0</p>
  <button id="star-btn">Поймать звезду ⭐</button>
</div>`,
    css: `body {
  font-family: sans-serif;
  background: #eef2ff;
  padding: 24px;
  text-align: center;
}

.arena {
  background: #ffffff;
  border-radius: 18px;
  padding: 24px;
}

#score {
  font-size: 26px;
  font-weight: bold;
  color: #4f46e5;
}

button {
  background: #6366f1;
  color: #ffffff;
  border: none;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: bold;
  cursor: pointer;
}`,
    js: `let points = 0;
const scoreEl = document.getElementById("score");
const starBtn = document.getElementById("star-btn");

starBtn?.addEventListener("click", () => {
  points += 1;
  if (scoreEl) scoreEl.textContent = "Очки: " + points;
});`,
  },
  {
    id: "quiz",
    label: "Космо-квиз",
    html: `<div class="quiz">
  <h3>Вопрос: какая планета красная?</h3>
  <button id="mars">Марс</button>
  <button id="venus">Венера</button>
  <p id="result"></p>
</div>`,
    css: `body {
  font-family: sans-serif;
  background: #0f172a;
  color: #ffffff;
  padding: 24px;
  text-align: center;
}

button {
  margin: 6px;
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: #f97316;
  color: #ffffff;
  font-weight: bold;
  cursor: pointer;
}`,
    js: `const result = document.getElementById("result");
document.getElementById("mars")?.addEventListener("click", () => {
  if (result) result.textContent = "Верно! Это Марс! 🚀";
});
document.getElementById("venus")?.addEventListener("click", () => {
  if (result) result.textContent = "Попробуй ещё раз!";
});`,
  },
  {
    id: "comic",
    label: "Комикс-сцена",
    html: `<div class="panel">
  <div class="badge">СЦЕНА 1 · ОРБИТА</div>
  <h3>Робот Коди нашёл сигнал!</h3>
  <p id="dialog">«Бип-буп! Кто-то просит помощи на Луне!»</p>
  <button id="next-btn">Дальше →</button>
</div>`,
    css: `body {
  font-family: sans-serif;
  background: #fffbeb;
  padding: 20px;
}

.panel {
  border: 3px solid #f97316;
  border-radius: 16px;
  padding: 20px;
  background: #ffffff;
}

.badge {
  font-size: 11px;
  font-weight: bold;
  color: #ea580c;
}

button {
  background: #f97316;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
}`,
    js: `const dialog = document.getElementById("dialog");
document.getElementById("next-btn")?.addEventListener("click", () => {
  if (dialog) dialog.textContent = "Коди включает ракетный двигатель и летит на Луну!";
});`,
  },
];

const SNIPPETS: Record<
  CodeFileTab,
  Array<{ label: string; snippet: string }>
> = {
  html: [
    { label: "+ Заголовок <h1>", snippet: "\n<h1>Новый заголовок</h1>" },
    { label: "+ Текст <p>", snippet: "\n<p>Привет! Это мой текст.</p>" },
    {
      label: "+ Кнопка <button>",
      snippet: '\n<button id="my-btn">Нажми меня</button>',
    },
    {
      label: "+ Блок <div>",
      snippet: '\n<div class="box">Содержимое блока</div>',
    },
    {
      label: "+ Список <ul>",
      snippet: "\n<ul>\n  <li>Пункт 1</li>\n  <li>Пункт 2</li>\n</ul>",
    },
  ],
  css: [
    { label: "+ Цвет текста", snippet: "\ncolor: #f97316;" },
    { label: "+ Фон", snippet: "\nbackground: #fff7ed;" },
    { label: "+ Скругление", snippet: "\nborder-radius: 14px;" },
    { label: "+ Отступ", snippet: "\npadding: 16px;" },
    { label: "+ По центру", snippet: "\ntext-align: center;" },
  ],
  js: [
    {
      label: "+ Клик по кнопке",
      snippet:
        '\ndocument.getElementById("my-btn")?.addEventListener("click", () => {\n  alert("Кнопка нажата!");\n});',
    },
    { label: "+ Сообщение alert", snippet: '\nalert("Привет, Codium!");' },
    {
      label: "+ Изменить текст",
      snippet:
        '\ndocument.querySelector("h1").textContent = "Обновлено!";',
    },
  ],
};

interface CodeEditorPanelProps {
  htmlCode: string;
  cssCode: string;
  jsCode: string;
  onChangeHtml: (v: string) => void;
  onChangeCss: (v: string) => void;
  onChangeJs: (v: string) => void;
  onApplyTemplate: (tpl: CodeTemplate) => void;
}

export function buildCombinedSrcDoc(htmlCode: string, cssCode: string, jsCode: string) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<style>${cssCode}</style>
</head>
<body>
${htmlCode}
<script>
try {
${jsCode}
} catch (e) {
  console.error(e);
}
</script>
</body>
</html>`;
}

export function CodeEditorPanel({
  htmlCode,
  cssCode,
  jsCode,
  onChangeHtml,
  onChangeCss,
  onChangeJs,
  onApplyTemplate,
}: CodeEditorPanelProps) {
  const [activeFile, setActiveFile] = useState<CodeFileTab>("html");
  const [expanded, setExpanded] = useState(false);

  const currentValue =
    activeFile === "html"
      ? htmlCode
      : activeFile === "css"
      ? cssCode
      : jsCode;

  const handleChange = (val: string) => {
    if (activeFile === "html") onChangeHtml(val);
    else if (activeFile === "css") onChangeCss(val);
    else onChangeJs(val);
  };

  const insertSnippet = (snippet: string) => {
    handleChange(`${currentValue}${snippet}`);
  };

  const extensions =
    activeFile === "html"
      ? [html({ autoCloseTags: true, matchClosingTags: true })]
      : activeFile === "css"
      ? [css()]
      : [javascript()];

  const combinedDoc = buildCombinedSrcDoc(htmlCode, cssCode, jsCode);

  return (
    <div className="space-y-4">
      {/* Templates & Size Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500">
            Стартовые шаблоны:
          </span>
          {CODE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onApplyTemplate(tpl)}
              className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-orange-400"
        >
          {expanded ? "Обычный размер" : "Увеличить редактор"}
        </button>
      </div>

      {/* Editor + Preview Grid */}
      <div
        className={`grid gap-5 ${
          expanded ? "grid-cols-1" : "lg:grid-cols-12"
        }`}
      >
        {/* 3-File CodeMirror IDE */}
        <div
          className={`overflow-hidden rounded-2xl border border-zinc-800 bg-[#282c34] ${
            expanded ? "" : "lg:col-span-7"
          }`}
        >
          {/* File Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-700/80 bg-zinc-900 px-3 py-2">
            <div className="flex gap-1.5">
              {(
                [
                  { id: "html", label: "index.html", badge: "HTML" },
                  { id: "css", label: "styles.css", badge: "CSS" },
                  { id: "js", label: "script.js", badge: "JS" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFile(tab.id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeFile === tab.id
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
            <span className="text-[11px] text-emerald-400">
              Автодополнение и автозакрытие тегов ВКЛ
            </span>
          </div>

          {/* Quick Snippet Bar */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-700/70 bg-zinc-900/70 px-3 py-2">
            <span className="text-[11px] font-semibold text-zinc-400">
              Вставить:
            </span>
            {SNIPPETS[activeFile].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => insertSnippet(item.snippet)}
                className="cursor-pointer rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-[11px] text-orange-300 hover:border-orange-500 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* CodeMirror 6 Editor */}
          <CodeMirror
            value={currentValue}
            height={expanded ? "520px" : "440px"}
            theme={oneDark}
            extensions={extensions}
            onChange={handleChange}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLine: true,
              autocompletion: true,
              closeBrackets: true,
              bracketMatching: true,
              foldGutter: true,
            }}
            className="text-sm"
          />
        </div>

        {/* Sandboxed Live Preview */}
        <div
          className={`flex flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${
            expanded ? "" : "lg:col-span-5"
          }`}
        >
          <div className="flex items-center justify-between border-b border-orange-100 px-4 py-2.5 text-xs font-semibold text-zinc-500 dark:border-zinc-800">
            <span>Живое превью (sandbox)</span>
            <span className="text-[11px] text-orange-500">
              HTML + CSS + JS
            </span>
          </div>
          <iframe
            title="Code Preview"
            sandbox="allow-scripts"
            srcDoc={combinedDoc}
            className={`w-full flex-1 bg-white ${
              expanded ? "h-[460px]" : "min-h-[460px]"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
