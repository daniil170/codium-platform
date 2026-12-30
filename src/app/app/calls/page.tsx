"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LiveKitRoom,
  VideoConference,
  useRoomContext,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { ConnectionState, RoomEvent, Track } from "livekit-client";
import PusherClient from "pusher-js";
import { useUser } from "@/components/UserProvider";

function createVirtualCameraStream(
  canvas: HTMLCanvasElement,
  userName: string
): { stream: MediaStream; stop: () => void } {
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

    const r = 48 + Math.sin(frame * 0.16) * 6;
    ctx.beginPath();
    ctx.arc(320, 155, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(249, 115, 22, 0.28)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(320, 155, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#f97316";
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CODIUM CAM", 320, 163);

    ctx.fillStyle = "#fdba74";
    ctx.font = "14px monospace";
    ctx.fillText(
      `${userName} · Эмулятор · ${new Date().toLocaleTimeString("ru-RU")}`,
      320,
      244
    );

    // Live pulsing dot
    ctx.beginPath();
    ctx.arc(28, 28, 6, 0, Math.PI * 2);
    ctx.fillStyle = frame % 12 < 6 ? "#ef4444" : "#f97316";
    ctx.fill();

    ctx.fillStyle = "#e4e4e7";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillText("LIVE VIRTUAL CAM", 42, 32);
  };

  draw();

  const captureFn = (
    canvas as HTMLCanvasElement & {
      captureStream?: (fps?: number) => MediaStream;
    }
  ).captureStream;

  if (typeof captureFn !== "function") {
    throw new Error("Браузер не поддерживает canvas.captureStream.");
  }

  const stream = captureFn.call(canvas, 15);
  const timer = window.setInterval(draw, 66);

  return {
    stream,
    stop: () => {
      window.clearInterval(timer);
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}

function LiveKitVirtualCameraBridge({
  enabled,
  userName,
  canvasRef,
  onError,
}: {
  enabled: boolean;
  userName: string;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onError: (message: string | null) => void;
}) {
  const room = useRoomContext();
  const [connected, setConnected] = useState(
    () => room.state === ConnectionState.Connected
  );
  const activeVirtualRef = useRef<{
    track: MediaStreamTrack;
    stop: () => void;
  } | null>(null);

  useEffect(() => {
    const syncState = () => {
      setConnected(room.state === ConnectionState.Connected);
    };
    syncState();
    room.on(RoomEvent.Connected, syncState);
    room.on(RoomEvent.Disconnected, syncState);
    return () => {
      room.off(RoomEvent.Connected, syncState);
      room.off(RoomEvent.Disconnected, syncState);
    };
  }, [room]);

  useEffect(() => {
    let cancelled = false;

    const cleanupVirtual = async () => {
      const current = activeVirtualRef.current;
      activeVirtualRef.current = null;
      if (!current) return;
      try {
        await room.localParticipant.unpublishTrack(current.track, true);
      } catch {
        // room might already be disconnected
      }
      current.stop();
    };

    if (!enabled || !connected) {
      void cleanupVirtual();
      return () => {
        cancelled = true;
      };
    }

    const publishVirtual = async () => {
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;
        await cleanupVirtual();
        await room.localParticipant.setCameraEnabled(false).catch(() => {});
        for (const pub of Array.from(
          room.localParticipant.videoTrackPublications.values()
        )) {
          if (pub.source === Track.Source.Camera && pub.track) {
            await room.localParticipant
              .unpublishTrack(pub.track, true)
              .catch(() => {});
          }
        }
        if (cancelled) return;

        const { stream, stop } = createVirtualCameraStream(canvas, userName);
        const videoTrack = stream.getVideoTracks()[0];
        if (!videoTrack) {
          stop();
          onError("Не удалось создать видеотрек эмулятора камеры.");
          return;
        }

        await room.localParticipant.publishTrack(videoTrack, {
          source: Track.Source.Camera,
          name: "codium-virtual-camera",
          simulcast: false,
        });

        if (cancelled) {
          await room.localParticipant
            .unpublishTrack(videoTrack, true)
            .catch(() => {});
          stop();
          return;
        }

        activeVirtualRef.current = { track: videoTrack, stop };
        onError(null);
      } catch {
        if (!cancelled) {
          onError("Не удалось передать видеопоток эмулятора в комнату LiveKit.");
        }
      }
    };

    void publishVirtual();

    return () => {
      cancelled = true;
      void cleanupVirtual();
    };
  }, [enabled, connected, room, userName, canvasRef, onError]);

  useEffect(() => {
    return () => {
      room.localParticipant.trackPublications.forEach((pub) => {
        pub.track?.mediaStreamTrack?.stop();
      });
      void room.disconnect(true).catch(() => {});
    };
  }, [room]);

  return null;
}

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
  const virtualCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const virtualStopRef = useRef<(() => void) | null>(null);

  const [room, setRoom] = useState<CallRoomData | null>(null);
  const [recordings, setRecordings] = useState<RecordingLesson[]>([]);

  // LiveKit state
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [livekitUrl, setLivekitUrl] = useState<string | null>(null);
  const [livekitNotice, setLivekitNotice] = useState<string | null>(null);

  // Local fallback camera / emulator state
  const [inCall, setInCall] = useState(false);
  const [virtualCam, setVirtualCam] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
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

  const stopStream = useCallback((resetVirtualFlag = true) => {
    if (virtualStopRef.current) {
      virtualStopRef.current();
      virtualStopRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActiveStream(null);
    if (resetVirtualFlag) {
      setVirtualCam(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (virtualStopRef.current) {
        virtualStopRef.current();
        virtualStopRef.current = null;
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (activeStream && inCall && !livekitToken) {
      if (el.srcObject !== activeStream) {
        el.srcObject = activeStream;
      }
      el.muted = true;
      el.play().catch(() => {});
    } else if (el.srcObject) {
      el.srcObject = null;
    }
  }, [activeStream, inCall, camOn, livekitToken]);

  const toggleVirtualCamera = () => {
    setCamError(null);

    // Inside active LiveKit room: bridge publishes/unpublishes the virtual camera track
    if (livekitToken) {
      setVirtualCam((prev) => !prev);
      return;
    }

    // Standalone local preview mode
    if (virtualCam) {
      stopStream(true);
      setCamOn(false);
      setInCall(false);
      return;
    }

    const canvas = virtualCanvasRef.current;
    if (!canvas) {
      setCamError("Холст эмулятора камеры ещё не инициализирован.");
      return;
    }

    try {
      stopStream(false);
      const { stream, stop } = createVirtualCameraStream(
        canvas,
        user?.name ?? "Ученик"
      );
      virtualStopRef.current = stop;
      streamRef.current = stream;
      setActiveStream(stream);
      setVirtualCam(true);
      setCamOn(true);
      setInCall(true);
    } catch {
      setCamError(
        "Не удалось запустить эмулятор камеры в текущем браузере."
      );
    }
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
          // Stop local preview stream, but keep virtualCam flag so LiveKit bridge takes over if enabled
          stopStream(false);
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
    stopStream(true);
    setInCall(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      setActiveStream(stream);
      setVirtualCam(false);
      setCamOn(true);
    } catch {
      setCamError(
        "Физическая камера недоступна — нажмите «Эмулятор камеры» или войдите по ссылке Zoom/Meet."
      );
      setCamOn(false);
    }
  };

  const leaveCall = () => {
    stopStream(true);
    setLivekitToken(null);
    setLivekitUrl(null);
    setInCall(false);
    setHandRaised(false);
  };

  const toggleCam = () => {
    if (!inCall && !livekitToken) {
      toggleVirtualCamera();
      return;
    }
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
      <canvas
        ref={virtualCanvasRef}
        width={640}
        height={360}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px opacity-0"
      />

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
          <button
            type="button"
            onClick={toggleVirtualCamera}
            className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
              virtualCam
                ? "border-indigo-500 bg-indigo-600 text-white hover:bg-indigo-700"
                : "border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
            }`}
          >
            {virtualCam ? "Эмулятор камеры: ВКЛ" : "Эмулятор камеры"}
          </button>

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
          {!livekitToken && (
            <button
              type="button"
              onClick={joinCall}
              className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
            >
              Подключиться к уроку
            </button>
          )}
          {inCall && (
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
          <div
            className="h-[580px]"
            data-lk-theme="default"
            data-virtual-cam={virtualCam ? "true" : undefined}
          >
            <LiveKitRoom
              serverUrl={livekitUrl}
              token={livekitToken}
              connect={true}
              video={!virtualCam}
              audio={!virtualCam}
              onMediaDeviceFailure={(_failure, kind) => {
                if (kind === "videoinput" || !kind) {
                  setVirtualCam(true);
                  setLivekitNotice(
                    "Физическая камера недоступна — автоматически включён эмулятор камеры."
                  );
                } else if (kind === "audioinput") {
                  setLivekitNotice(
                    "Микрофон недоступен в браузере (комната подключена без микрофона)."
                  );
                }
              }}
              onDisconnected={leaveCall}
              className="h-full"
            >
              <LiveKitVirtualCameraBridge
                enabled={virtualCam}
                userName={user?.name ?? "Ученик"}
                canvasRef={virtualCanvasRef}
                onError={setCamError}
              />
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
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className={
                    inCall && camOn
                      ? "h-full w-full object-cover"
                      : "hidden"
                  }
                />
                {(!inCall || !camOn) && (
                  <div className="space-y-2 p-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/20 text-lg font-bold text-orange-400">
                      {(user?.name ?? "ВЫ").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold text-zinc-300">
                      {inCall
                        ? "Камера выключена"
                        : "Нажмите «Подключиться к уроку» или «Эмулятор камеры»"}
                    </div>
                    <div className="text-xs text-zinc-500">
                      Эмулятор камеры работает как локально, так и внутри комнаты LiveKit.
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
