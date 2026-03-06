import { getToken } from "./api";

type MessageHandler = (data: any) => void;

let ws: WebSocket | null = null;
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
const handlers: MessageHandler[] = [];

export function connectBoard(boardId: number) {
  disconnect();

  const token = getToken();
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const url = `${protocol}//${location.host}/ws/board/${boardId}/?token=${token}`;

  ws = new WebSocket(url);

  ws.onopen = () => {
    heartbeatInterval = setInterval(() => {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "presence.heartbeat" }));
      }
    }, 30000);
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      handlers.forEach((h) => h(data));
    } catch {}
  };

  ws.onclose = () => {
    cleanup();
    reconnectTimeout = setTimeout(() => connectBoard(boardId), 3000);
  };

  ws.onerror = () => {
    ws?.close();
  };
}

export function disconnect() {
  cleanup();
  if (ws) {
    ws.onclose = null;
    ws.close();
    ws = null;
  }
}

function cleanup() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }
}

export function onMessage(handler: MessageHandler) {
  handlers.push(handler);
  return () => {
    const idx = handlers.indexOf(handler);
    if (idx >= 0) handlers.splice(idx, 1);
  };
}
