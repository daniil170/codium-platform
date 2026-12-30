import { EventEmitter } from "events";

export type RealtimeChannel = "messages" | "calls";

export interface RealtimeEvent {
  channel: RealtimeChannel;
  at: number;
}

const globalForRealtime = globalThis as unknown as {
  codiumBus?: EventEmitter;
};

const bus = globalForRealtime.codiumBus ?? new EventEmitter();
bus.setMaxListeners(100);

if (process.env.NODE_ENV !== "production") {
  globalForRealtime.codiumBus = bus;
}

export function publishRealtimeEvent(channel: RealtimeChannel) {
  bus.emit("event", { channel, at: Date.now() } satisfies RealtimeEvent);
}

export function subscribeRealtime(
  listener: (event: RealtimeEvent) => void
): () => void {
  bus.on("event", listener);
  return () => {
    bus.off("event", listener);
  };
}
