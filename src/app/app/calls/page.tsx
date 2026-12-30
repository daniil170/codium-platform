"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import PusherClient from "pusher-js";
import { useUser } from "@/components/UserProvider";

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
  recordingUrl?: string | null;
}

export default function CallsPage() {
  const { user } = useUser();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasTimerRef = useRef<number | null>(null);

  const [room, setRoom] = useState<CallRoomData | null>(null);
  const [recordings, setRecordings] = useState<RecordingLesson[]>([]);

  // LiveKit state
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [livekitUrl, setLivekitUrl] = useState<string | null>(null);
  const [livekitNotice, setLivekitNotice] = useState<string | null>(null);

  // Local fallback camera / emulator state
  const [inCall, setInCall] = useState(false);
  const [virtualCam, setVirtualCam] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(true);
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
        // ignore heartbeat
      }
    };

    let pusher: PusherClient | null = null;
    const pKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (pKey && pCluster) {
      pusher = new PusherClient(pKey, { cluster: pCluster });
      const channel = pusher.subscribe("codium-realtime");
      channel.bind("calls", () => sync());
    }

    const timer = setInterval(sync, 10000);
    return () => {
      active = false;
      es.close();
      pusher?.disconnect();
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
    setLivekitNotice(null);

    // 1. Try real LiveKit multi-user room first
    try {
      const res = await fetch("/api/calls/token", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.configured && data.token && data.url) {
          stopStream();
          setLivekitToken(data.token);
          setLivekitUrl(data.url);
          setInCall(true);
          return;
        }
        if (data.message) {
          setLivekitNotice(data.message);
        }
      }
    } catch {
      // fall through to local device preview
    }

    // 2. Fallback to local WebRTC device preview when LiveKit keys are not yet configured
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
        "Физическая камера недоступна — можно включить виртуальный эмулятор камеры или войти по ссылке Zoom/Meet."
      );
      setCamOn(false);
    }
  };

  const leaveCall = () => {
    stopStream();
    setLivekitToken(null);
    setLivekitUrl(null);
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
            Видеозвонки (LiveKit / Zoom)
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {room?.title ?? "Живые групповые занятия с преподавателем."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!livekitToken && (
            <button
              type="button"
              onClick={startVirtualCamera}
              className="cursor-pointer rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              {virtualCam ? "Эмулятор камеры активен" : "Эмулятор камеры (Локально)"}
            </button>
          )}

          {room?.zoomUrl && (
            <a
              href={room.zoomUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              Открыть Zoom / Meet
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
            <button
              type="button"
              onClick={leaveCall}
              className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Завершить звонок
            </button>
          )}
        </div>
      </div>

      {livekitNotice && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
          {livekitNotice}
        </div>
      )}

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
            Резервная ссылка Zoom / Meet:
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

      {/* Real LiveKit Multi-User Video Room when configured */}
      {livekitToken && livekitUrl ? (
        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-lg">
          <div className="h-[580px]" data-lk-theme="default">
            <LiveKitRoom
              serverUrl={livekitUrl}
              token={livekitToken}
              connect={true}
              video={true}
              audio={true}
              onDisconnected={leaveCall}
              className="h-full"
            >
              <VideoConference />
            </LiveKitRoom>
          </div>
        </div>
      ) : (
        /* Local Preview + Persistent Lesson Chat */
        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 text-white shadow-lg">
          <div className="grid gap-4 p-4 lg:grid-cols-12">
            <div className={chatOpen ? "lg:col-span-8" : "lg:col-span-12"}>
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
                  <div className="space-y-2 p-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/20 text-lg font-bold text-orange-400">
                      {(user?.name ?? "ВЫ").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold text-zinc-300">
                      Нажмите «Подключиться к уроку» для запуска комнаты
                    </div>
                    <div className="text-xs text-zinc-500">
                      Реальные участники появятся автоматически после подключения LIVEKIT_* ключей.
                    </div>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
                  <span>{user?.name ?? "Вы"} (Вы)</span>
                  {virtualCam && (
                    <span className="text-indigo-300">· Эмулятор</span>
                  )}
                  {!micOn && <span className="text-red-400">· Без звука</span>}
                  {handRaised && (
                    <span className="text-orange-400">· Рука поднята</span>
                  )}
                </div>
              </div>
            </div>

            {/* In-Call Chat */}
            {chatOpen && (
              <div className="flex h-[360px] flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-4 lg:h-auto">
                <div className="border-b border-zinc-800 pb-2 text-sm font-bold">
                  Чат урока
                </div>
                <div className="my-3 flex-1 space-y-2.5 overflow-y-auto text-xs">
                  {(room?.messages ?? []).length === 0 && (
                    <div className="text-zinc-500">
                      Сообщений в чате урока пока нет.
                    </div>
                  )}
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
              className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                micOn
                  ? "bg-zinc-800 text-white hover:bg-zinc-700"
                  : "bg-red-500/20 text-red-400 ring-1 ring-red-500/40"
              }`}
            >
              <span>{micOn ? "Микрофон" : "Без звука"}</span>
            </button>

            <button
              type="button"
              onClick={toggleCam}
              className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                camOn
                  ? "bg-zinc-800 text-white hover:bg-zinc-700"
                  : "bg-red-500/20 text-red-400 ring-1 ring-red-500/40"
              }`}
            >
              <span>{camOn ? "Камера" : "Камера выкл"}</span>
            </button>

            <button
              type="button"
              onClick={() => setHandRaised((h) => !h)}
              className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                handRaised
                  ? "bg-orange-500 text-white shadow-md shadow-orange-500/25"
                  : "bg-zinc-800 text-white hover:bg-zinc-700"
              }`}
            >
              <span>{handRaised ? "Рука поднята" : "Рука"}</span>
            </button>

            <button
              type="button"
              onClick={() => setChatOpen((c) => !c)}
              className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                chatOpen
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-800 text-white hover:bg-zinc-700"
              }`}
            >
              <span>Чат</span>
            </button>
          </div>
        </div>
      )}

      {/* Past Recordings */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Записи прошедших уроков</h2>
        {recordings.length === 0 ? (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Записи появятся после проведения первых уроков.
          </p>
        ) : (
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
                </div>
                {rec.recordingUrl ? (
                  <a
                    href={rec.recordingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400"
                  >
                    Открыть запись
                  </a>
                ) : (
                  <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-500 dark:bg-zinc-800">
                    Запись готовится
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
