import { useEffect, useState, useRef } from "react";
import { useFetcher, useRevalidator } from "react-router";
import { io } from "socket.io-client";
import type { Entry, send } from "./services.server";
export default function Chat({
  messages,
  staff = false,
}: {
  messages: Entry[] | null;
  staff?: boolean;
}) {
  const [selected, select] = useState("");
  const [online, setOnline] = useState(false);
  const fetcher = useFetcher<typeof send>();
  const form = useRef<HTMLFormElement>(null);
  const { revalidate } = useRevalidator();
  const ready = !!messages;
  useEffect(() => {
    if (!ready) return;
    const socket = io({ transports: ["websocket"] });
    socket.on("sync", () => {
      setOnline(true);
      void revalidate();
    });
    socket.on("disconnect", () => setOnline(false));
    return () => {
      socket.disconnect();
    };
  }, [ready, revalidate]);
  useEffect(() => {
    if (fetcher.data?.sent) form.current?.reset();
  }, [fetcher.data]);
  if (!messages) return <p>Chat is currently offline.</p>;
  const threads = [...new Set(messages.map((m) => m.thread))].reverse();
  const thread = selected || threads[0];
  if (staff && !thread) return <p>No messages yet.</p>;
  return (
    <div>
      <small>{online ? "● Connected" : "Connecting…"}</small>
      {staff && (
        <select
          aria-label="Conversation"
          value={thread}
          onChange={(e) => select(e.target.value)}
        >
          {threads.map((t) => (
            <option key={t} value={t}>
              {t.slice(0, 8)}
            </option>
          ))}
        </select>
      )}
      <div aria-live="polite" className="chat-history">
        {messages
          .filter((m) => !staff || m.thread === thread)
          .map((m) => (
            <p key={m.id}>
              <strong>{m.admin ? "Admin" : m.email || "Visitor"}</strong> ·{" "}
              {m.body}
            </p>
          ))}
      </div>
      <fetcher.Form key={thread} ref={form} method="post">
        {staff ? (
          <input type="hidden" name="thread" value={thread} />
        ) : (
          <input
            aria-label="Email"
            type="email"
            name="email"
            placeholder="Email for replies (optional)"
          />
        )}
        <textarea
          name="body"
          aria-label="Message"
          required
          maxLength={1500}
          placeholder="Write a message…"
        />
        <button disabled={fetcher.state !== "idle"}>Send message</button>
        <span role="status">
          {fetcher.data?.error || fetcher.data?.warning}
        </span>
      </fetcher.Form>
    </div>
  );
}
