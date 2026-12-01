/**
 * 轻量跨窗口演示同步通道（基于原生 BroadcastChannel，零外部依赖）。
 * SlideDeck 与 PresenterView 共享同一协议：任一端翻页或推进分步时广播最新状态，
 * 新打开的演讲者窗口会自动发一次 request 拉取主屏当前页码。
 */
export interface SlideSyncPayload {
  type: "hulian:slide-sync";
  senderId: string;
  index: number;
  step: number;
  timestamp: number;
}

export interface SlideSyncRequest {
  type: "hulian:slide-sync-request";
  senderId: string;
}

export type SlideSyncPacket = SlideSyncPayload | SlideSyncRequest;

export interface SlideSyncHandle {
  broadcast: (index: number, step: number) => void;
  requestSync: () => void;
  close: () => void;
}

let seq = 0;

export function createSlideSyncChannel(
  channelName: string,
  callbacks: {
    onSync: (index: number, step: number) => void;
    onRequest?: () => { index: number; step: number } | null;
  },
): SlideSyncHandle | null {
  if (!channelName || typeof BroadcastChannel === "undefined") return null;
  const senderId = `slide-sync-${Date.now()}-${++seq}`;
  let channel: BroadcastChannel;
  try {
    channel = new BroadcastChannel(channelName);
  } catch {
    return null;
  }

  const broadcast = (index: number, step: number) => {
    const packet: SlideSyncPayload = {
      type: "hulian:slide-sync",
      senderId,
      index,
      step,
      timestamp: Date.now(),
    };
    try {
      channel.postMessage(packet);
    } catch {
      // 通道已关闭时安全忽略
    }
  };

  const requestSync = () => {
    const packet: SlideSyncRequest = {
      type: "hulian:slide-sync-request",
      senderId,
    };
    try {
      channel.postMessage(packet);
    } catch {
      // 忽略
    }
  };

  channel.onmessage = (event: MessageEvent<SlideSyncPacket>) => {
    const data = event.data;
    if (!data || typeof data !== "object" || data.senderId === senderId) return;
    if (data.type === "hulian:slide-sync") {
      if (typeof data.index === "number" && typeof data.step === "number") {
        callbacks.onSync(data.index, data.step);
      }
    } else if (data.type === "hulian:slide-sync-request") {
      const current = callbacks.onRequest?.();
      if (current) broadcast(current.index, current.step);
    }
  };

  return {
    broadcast,
    requestSync,
    close: () => {
      try {
        channel.close();
      } catch {
        // 忽略
      }
    },
  };
}
