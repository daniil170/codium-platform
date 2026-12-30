"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useUser } from "@/components/UserProvider";

const PARTICIPANTS = [
  { id: "p1", name: "Даниил Ивакин", role: "Преподаватель", speaking: true },
  { id: "p2", name: "София Р.", role: "Ученик", speaking: false },
  { id: "p3", name: "Максим В.", role: "Ученик", speaking: false },
];

interface CallRoomData {
  id: string;
  title: string;
  lessonNumber: number;
  scheduledTime: string;
  zoomUrl: string | null;
  messages: Array<{ id: string; authorName: string; text: string }>;
}

interface RecordingLesson {
  id: string;
  number: number;
  title: string;
}

export default function CallsPage() {
  const { user } = useUser();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasTimerRef = useRef<number | null>(null);

  const [room, setRoom] = useState<CallRoomData | null>(null);
  const [recordings, setRecordings] = useState<RecordingLesson[]>([]);
  const [simSpeaking, setSimSpeaking] = useState(false);
  const [simHand, setSimHand] = useState(false);

  const [inCall, setInCall] = useState(false);
  const [virtualCam, setVirtualCam] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [msgInput, setMsgInput] = useState("");
  const [zoomInput, setZoomInput] = useState("");
  const [zoomSaved, setZoomSaved] = useState(false);

  const loadCallData = useCallback(async () => {
    const res = await fetch("/api/calls", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setRoom(data.room ?? null);
    if (data.room?.zoomUrl) setZoomInput(data.room.zoomUrl);
    setRecordings(data.recordings ?? []);
    setSimSpeaking(Boolean(data.simSpeaking));
    setSimHand(Boolean(data.simHand));
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      fetch("/api/calls", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          setRoom(data.room ?? null);
          setZoomInput((prev) => prev || data.room?.zoomUrl || "");
          setRecordings(data.recordings ?? []);
          setSimSpeaking(Boolean(data.simSpeaking));
          setSimHand(Boolean(data.simHand));
        })
        .catch(() => {});
    };
    sync();
    const es = new EventSource("/api/realtime");
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        if (parsed.channel === "calls") sync();
      } catch {
        // ignore heartbeat/invalid payload
      }
    };
    const timer = setInterval(sync, 15000);
    return () => {
      active = false;
      es.close();
      clearInterval(timer);
    };
  }, []);

  const stopStream = () => {
    if (canvasTimerRef.current !== null) {
      window.clearInterval(canvasTimerRef.current);
      canvasTimerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setVirtualCam(false);
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  const startVirtualCamera = () => {
    stopStream();
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    const draw = () => {
      if (!ctx) return;
      frame += 1;
      const grad = ctx.createLinearGradient(0, 0, 640, 360);
      grad.addColorStop(0, "#18181b");
      grad.addColorStop(1, "#312e81");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 360);

      // Animated pulse circle
      const r = 48 + Math.sin(frame * 0.12) * 6;
      ctx.beginPath();
      ctx.arc(320, 165, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(249, 115, 22, 0.28)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(320, 165, 34, 0, Math.PI * 2);
      ctx.fillStyle = "#f97316";
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CODIUM CAM", 320, 173);

      ctx.fillStyle = "#fdba74";
      ctx.font = "14px monospace";
      ctx.fillText(
        `Эмулятор камеры · ${new Date().toLocaleTimeString("ru-RU")}`,
        320,
        248
      );
    };

    draw();
    canvasTimerRef.current = window.setInterval(draw, 100);
    const stream = canvas.captureStream(15);
    streamRef.current = stream;
    setVirtualCam(true);
    setCamOn(true);
    setInCall(true);
    setCamError(null);

    requestAnimationFrame(() => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    });
  };

  const joinCall = async () => {
    setCamError(null);
    setInCall(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      setVirtualCam(false);
      setCamOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCamError(
        "Физическая камера недоступна — можно включить виртуальный эмулятор камеры."
      );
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

  const sendCallMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim() || !room) return;
    const text = msgInput.trim();
    setMsgInput("");
    const res = await fetch("/api/calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId: room.id, text }),
    });
    if (res.ok) {
      await loadCallData();
    }
  };

  const updateZoomUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;
    setZoomSaved(false);
    const res = await fetch("/api/calls", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId: room.id, zoomUrl: zoomInput }),
    });
    if (res.ok) {
      setZoomSaved(true);
      await loadCallData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Видеозвонки (встроенный Zoom)
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {room?.title ?? "Живые уроки с группой и преподавателем внутри платформы."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startVirtualCamera}
            className="cursor-pointer rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
          >
            {virtualCam ? "Эмулятор камеры активен" : "Эмулятор камеры (Локально)"}
          </button>

          {room?.zoomUrl && (
            <a
              href={room.zoomUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              Открыть Zoom-резерв
            </a>
          )}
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
              В эфире · Урок {room?.lessonNumber ?? 2}
            </span>
          )}
        </div>
      </div>

      {camError && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-medium text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300">
          {camError}
        </div>
      )}

      {user?.role === "teacher" && room && (
        <form
          onSubmit={updateZoomUrl}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-orange-100 bg-white p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900"
        >
          <span className="font-bold text-orange-500">
            Ссылка Zoom / Meet для урока:
          </span>
          <input
            type="url"
            value={zoomInput}
            onChange={(e) => setZoomInput(e.target.value)}
            placeholder="https://zoom.us/j/..."
            className="min-w-[220px] flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-1.5 outline-none dark:border-zinc-800 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-orange-500 px-3.5 py-1.5 font-semibold text-white hover:bg-orange-600"
          >
            {zoomSaved ? "Сохранено" : "Сохранить ссылку"}
          </button>
        </form>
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
                <span>{user?.name ?? "Вы"} (Вы)</span>
                {virtualCam && <span className="text-indigo-300">· Эмулятор</span>}
                {!micOn && <span className="text-red-400">· Без звука</span>}
                {handRaised && (
                  <span className="text-orange-400">· Рука поднята</span>
                )}
              </div>
            </div>

            {/* Other Participants */}
            {PARTICIPANTS.map((p) => {
              const isSpeakingNow =
                (p.speaking && inCall) || (simSpeaking && p.id === "p2");
              const isHandUp = simHand && p.id === "p2";
              return (
                <div
                  key={p.id}
                  className={`relative flex aspect-video items-center justify-center rounded-2xl border bg-zinc-900 transition ${
                    isSpeakingNow
                      ? "border-orange-500 ring-2 ring-orange-500/30"
                      : "border-zinc-800"
                  }`}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-lg font-bold text-indigo-300">
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
                    <span>
                      {p.name} · <span className="text-zinc-400">{p.role}</span>
                    </span>
                    {isSpeakingNow && (
                      <span className="text-emerald-400">· Говорит</span>
                    )}
                    {isHandUp && (
                      <span className="text-orange-400">· Рука поднята</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* In-Call Chat */}
          {chatOpen && (
            <div className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-4">
              <div className="border-b border-zinc-800 pb-2 text-sm font-bold">
                Чат урока
              </div>
              <div className="my-3 flex-1 space-y-2.5 overflow-y-auto text-xs">
                {(room?.messages ?? []).map((m) => (
                  <div key={m.id} className="rounded-xl bg-zinc-800/80 p-2.5">
                    <span className="font-semibold text-orange-400">
                      {m.authorName}:{" "}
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
        <div className="mt-3 space-y-2.5">
          {recordings.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="text-sm font-bold">
                  Урок {rec.number}: {rec.title}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Длительность: 45 мин · Группа Пилот-1
                </div>
              </div>
              <span className="rounded-lg bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
                Запись доступна
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
