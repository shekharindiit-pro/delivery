import { io, Socket } from "socket.io-client";
import { SERVER_URL } from "@common/config/api/server";

// One shared socket connection for the whole app (notifications, etc.). The server
// authenticates it from the JWT and joins it to the right rooms based on role, so the
// client never has to poll — new alerts are pushed over "notification:new".
let socket: Socket | null = null;
let currentToken: string | null = null;

export const getSocket = (token: string): Socket => {
  // Reuse only if it's the SAME token. If the token changed (re-login) or an earlier
  // call created a socket with a stale token, tear it down and reconnect cleanly.
  if (socket && currentToken === token) return socket;
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = token;
  socket = io(SERVER_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
  });
  // Keep only a quiet failure warning (no success/handshake noise).
  socket.on("connect_error", (e) =>
    console.warn("[socket] connect_error:", e && e.message)
  );
  return socket;
};

export const closeSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = null;
};
