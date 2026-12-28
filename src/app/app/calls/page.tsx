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
        <div className="flex flex-wrap items-center justify-center gap-2.5 border-t border-zinc-800 bg-zinc-900/90 px-4 py-3.5">
          <button
            type="button"
            onClick={toggleMic}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              micOn
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {micOn ? "Микрофон вкл" : "Микрофон выкл"}
          </button>

          <button
            type="button"
            onClick={toggleCam}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              camOn
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {camOn ? "Камера вкл" : "Камера выкл"}
          </button>

          <button
            type="button"
            onClick={() => setHandRaised((h) => !h)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              handRaised
                ? "bg-orange-500 text-white"
                : "bg-zinc-800 text-white hover:bg-zinc-700"
            }`}
          >
            {handRaised ? "Рука поднята" : "Поднять руку"}
          </button>

          <button
            type="button"
            onClick={() => setChatOpen((c) => !c)}
            className="cursor-pointer rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700"
          >
            {chatOpen ? "Скрыть чат" : "Чат урока"}
          </button>

          {inCall && (
            <button
              type="button"
              onClick={leaveCall}
              className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Выйти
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
