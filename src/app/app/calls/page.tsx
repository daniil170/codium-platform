"use client";

import { useEffect, useRef, useState } from "react";

const PARTICIPANTS = [
  { id: "p1", name: "Даниил Ивакин", role: "Преподаватель", speaking: true },
  { id: "p2", name: "София Р.", role: "Ученик", speaking: false },
  { id: "p3", name: "Максим В.", role: "Ученик", speaking: false },
];

export default function CallsPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [callMessages, setCallMessages] = useState([
    { author: "Даниил Ивакин", text: "Всем привет! Открывайте песочницу." },
  ]);
  const [msgInput, setMsgInput] = useState("");

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  const joinCall = async () => {
    setCamError(null);
    setInCall(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCamError("Камера или микрофон недоступны — включён режим наблюдателя.");
      setCamOn(false);
    }
  };

  const leaveCall = () => {
    stopStream();
    setInCall(false);
    setHandRaised(false);
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const sendCallMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    setCallMessages((prev) => [
      ...prev,
      { author: "Вы", text: msgInput.trim() },
    ]);
    setMsgInput("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Видеозвонки (встроенный Zoom)
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Живые уроки с группой и преподавателем прямо внутри платформы.
          </p>
        </div>

        {!inCall ? (
          <button
            type="button"
            onClick={joinCall}
            className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
          >
            Подключиться к уроку
          </button>
        ) : (
          <span className="rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            В эфире · Урок 2
          </span>
        )}
      </div>

      {camError && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-medium text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300">
          {camError}
        </div>
      )}

      {/* Video Room */}
      <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 text-white shadow-lg">
        <div className="grid gap-4 p-4 lg:grid-cols-12">
          <div
            className={`grid gap-3 sm:grid-cols-2 ${
              chatOpen ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            {/* My Video Tile */}
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
              {inCall && camOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/20 text-lg font-bold text-orange-400">
                  ВЫ
                </div>
              )}
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
                <span>Артём К. (Вы)</span>
                {!micOn && <span className="text-red-400">· Без звука</span>}
                {handRaised && <span className="text-orange-400">· Рука поднята</span>}
              </div>
            </div>

            {/* Other Participants */}
            {PARTICIPANTS.map((p) => (
              <div
                key={p.id}
                className={`relative flex aspect-video items-center justify-center rounded-2xl border bg-zinc-900 ${
                  p.speaking && inCall
                    ? "border-orange-500"
                    : "border-zinc-800"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-lg font-bold text-indigo-300">
                  {p.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
                  {p.name} · <span className="text-zinc-400">{p.role}</span>
                </div>
              </div>
            ))}
          </div>

          {/* In-Call Chat */}
          {chatOpen && (
            <div className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-4">
              <div className="border-b border-zinc-800 pb-2 text-sm font-bold">
                Чат урока
              </div>
              <div className="my-3 flex-1 space-y-2.5 overflow-y-auto text-xs">
                {callMessages.map((m, i) => (
                  <div key={i} className="rounded-xl bg-zinc-800/80 p-2.5">
                    <span className="font-semibold text-orange-400">
                      {m.author}:{" "}
                    </span>
                    <span className="text-zinc-200">{m.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={sendCallMsg} className="flex gap-2">
                <input
                  type="text"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  placeholder="Написать в чат..."
                  className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-orange-500 px-3 py-2 text-xs font-semibold text-white"
                >
                  Ок
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-zinc-800 bg-zinc-900/95 px-4 py-4">
          <button
            type="button"
            onClick={toggleMic}
            title={micOn ? "Выключить микрофон" : "Включить микрофон"}
            className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
              micOn
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "bg-red-500/20 text-red-400 ring-1 ring-red-500/40"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
              {!micOn && <line x1="3" y1="3" x2="21" y2="21" className="text-red-400" />}
            </svg>
            <span className="hidden sm:inline">{micOn ? "Микрофон" : "Без звука"}</span>
          </button>

          <button
            type="button"
            onClick={toggleCam}
            title={camOn ? "Выключить камеру" : "Включить камеру"}
            className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
              camOn
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "bg-red-500/20 text-red-400 ring-1 ring-red-500/40"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m22 8-6 4 6 4V8Z" />
              <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
              {!camOn && <line x1="2" y1="2" x2="22" y2="22" className="text-red-400" />}
            </svg>
            <span className="hidden sm:inline">{camOn ? "Камера" : "Камера выкл"}</span>
          </button>

          <button
            type="button"
            onClick={() => setHandRaised((h) => !h)}
            title="Поднять руку"
            className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
              handRaised
                ? "bg-orange-500 text-white shadow-md shadow-orange-500/25"
                : "bg-zinc-800 text-white hover:bg-zinc-700"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v0" />
              <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" />
              <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" />
              <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
            </svg>
            <span className="hidden sm:inline">{handRaised ? "Рука поднята" : "Рука"}</span>
          </button>

          <button
            type="button"
            onClick={() => setChatOpen((c) => !c)}
            title="Чат урока"
            className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
              chatOpen
                ? "bg-indigo-500 text-white"
                : "bg-zinc-800 text-white hover:bg-zinc-700"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="hidden sm:inline">Чат</span>
          </button>

          {inCall && (
            <button
              type="button"
              onClick={leaveCall}
              title="Выйти из звонка"
              className="flex cursor-pointer items-center gap-2 rounded-2xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-red-600/20 transition-all hover:bg-red-700 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
                <line x1="22" y1="2" x2="2" y2="22" />
              </svg>
              <span>Выйти</span>
            </button>
          )}
        </div>
      </div>

      {/* Past Recordings */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Записи прошедших уроков</h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <div className="text-sm font-bold">
              Урок 1: Как работают нейросети и что такое промпт
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Длительность: 45 мин · Группа Пилот-1
            </div>
          </div>
          <span className="rounded-lg bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
            Запись доступна
          </span>
        </div>
      </div>
    </div>
  );
}
