import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { createRequestHandler } from "@react-router/express";
import { rateLimit } from "express-rate-limit";
import {
  identity,
  origin,
  inboundAddress,
  receiveReply,
} from "./app/services.server.ts";

const dev = process.argv.includes("--dev");
const app = express();
if (process.env.TRUST_PROXY_HOPS)
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
const server = createServer(app);
const io = new Server(server, {
  allowRequest: (req, cb) => cb(null, req.headers.origin === origin),
  transports: ["websocket"],
});
globalThis.portfolioIO = io;
io.use(async (socket, next) => {
  try {
    const user = await identity(socket.request.headers.cookie);
    if (!user.id) return next(new Error("Session required"));
    socket.data.user = { id: user.id, admin: user.admin };
    next();
  } catch {
    next(new Error("Invalid session"));
  }
});
io.on("connection", (socket) => {
  const user = socket.data.user;
  socket.join(user.admin ? "staff" : user.id);
  socket.emit("sync");
});
app.use(
  rateLimit({
    windowMs: 60000,
    limit: 20,
    skip: (req) => req.method === "GET" || req.method === "HEAD",
  }),
);
app.use((req, res, next) => {
  if (!["GET", "HEAD"].includes(req.method) && req.headers.origin !== origin)
    return res.sendStatus(403);
  next();
});
const vite = dev
  ? await (
      await import("vite")
    ).createServer({
      server: { middlewareMode: true, hmr: { server } },
      appType: "custom",
    })
  : null;
app.use(
  vite ? vite.middlewares : express.static("build/client", { index: false }),
);
app.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
app.use(
  createRequestHandler({
    mode: dev ? "development" : "production",
    build: vite
      ? () => vite.ssrLoadModule("virtual:react-router/server-build")
      : await import("./build/server/index.js"),
  }),
);
server.listen(Number(process.env.PORT || 3000), () =>
  console.log("Portfolio at", origin),
);

const mailbox = inboundAddress();
if (mailbox && process.env.MONGODB_URI) {
  const { startInbox } = await import("./app/inbox.server.ts");
  startInbox(mailbox, receiveReply);
}
