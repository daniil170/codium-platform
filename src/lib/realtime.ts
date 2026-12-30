import { EventEmitter } from "events";
import Pusher from "pusher";

export type RealtimeChannel = "messages" | "calls";

export interface RealtimeEvent {
  channel: RealtimeChannel;
  threadId?: string;
  at: number;
}

const globalForRealtime = globalThis as unknown as {
  codiumBus?: EventEmitter;
  pusherServer?: Pusher | null;
};

const bus = globalForRealtime.codiumBus ?? new EventEmitter();
bus.setMaxListeners(100);

if (process.env.NODE_ENV !== "production") {
  globalForRealtime.codiumBus = bus;
}

function getPusherServer(): Pusher | null {
  if (globalForRealtime.pusherServer !== undefined) {
    return globalForRealtime.pusherServer;
  }

  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const cluster = process.env.PUSHER_CLUSTER?.trim();

  if (!appId || !key || !secret || !cluster) {
    globalForRealtime.pusherServer = null;
    return null;
  }

  globalForRealtime.pusherServer = new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true,
  });
  return globalForRealtime.pusherServer;
}

export function publishRealtimeEvent(
  channel: RealtimeChannel,
  threadId?: string
) {
  const payload: RealtimeEvent = { channel, threadId, at: Date.now() };
  bus.emit("event", payload);

  const pusher = getPusherServer();
  if (pusher) {
    pusher.trigger("codium-realtime", channel, payload).catch((err) => {
      console.error("Pusher trigger error:", err);
    });
  }
}

export function subscribeRealtime(
  listener: (event: RealtimeEvent) => void
): () => void {
  bus.on("event", listener);
  return () => {
    bus.off("event", listener);
  };
}
