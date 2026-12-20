import { useEffect, useState, useRef, useCallback } from "react";

import { io } from "socket.io-client";
import { LoaderCircle, Send } from "lucide-react";
import type { Entry } from "./services.server";
export default function Chat({
  messages,
  staff = false,
}: {
  messages: Entry[] | null;
  staff?: boolean;
}) {
  const [selected, select] = useState("");
  const [online, setOnline] = useState(false);
  const [entries, setEntries] = useState(messages);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [stale, setStale] = useState(false);
  const latest = useRef(0);
  const endpoint = staff ? "/chat?staff" : "/chat";
  const ready = !!messages;
  const refresh = useCallback(async () => {
    const seq = ++latest.current;
    try {
      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw Error();
      const rows = await response.json();
      if (!Array.isArray(rows)) throw Error();
      if (seq === latest.current) {
        setEntries(rows);
        setStale(false);
      }
    } catch {
      if (seq === latest.current) setStale(true);
    }
  }, [endpoint]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(25000),
      });
      if (response.status === 401) {
        setNotice("Session expired. Copy your draft before reloading.");
        return;
      }
      if (response.status === 429) {
        setNotice("Too many requests. Wait a minute before retrying.");
        return;
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.sent) {
        form.reset();
        setNotice(result.warning || "Message sent.");
      } else if (result.error) setNotice(result.error);
      else throw Error();
    } catch {
      setNotice(
        "Delivery unconfirmed. Check the conversation before retrying. Your draft is still here.",
      );
    } finally {
      setBusy(false);
      void refresh();
    }
  }
  useEffect(() => {
    if (!ready) return;
    const socket = io({ transports: ["websocket"] });
    socket.on("sync", () => {
      setOnline(true);
      void refresh();
    });
    socket.on("disconnect", () => setOnline(false));
    return () => {
      socket.disconnect();
    };
  }, [ready, refresh]);
  if (!entries || !ready) return <p>Chat is currently offline.</p>;
  const threads = [...new Set(entries.map((m) => m.thread))].reverse();
  const thread = selected || threads[0];
  if (staff && !thread) return <p>No messages yet.</p>;
  return (
    <div>
      <small>{online ? "● Connected" : "Connecting…"}</small>
      {staff && (
        <select
          aria-label="Conversation"
          disabled={busy}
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
        {entries
          .filter((m) => !staff || m.thread === thread)
          .map((m) => (
            <p key={m.id}>
              <strong>{m.admin ? "Admin" : m.email || "Visitor"}</strong> ·{" "}
              {m.body}
            </p>
          ))}
      </div>
      {stale && <button onClick={refresh}>Refresh conversation</button>}
      <form key={staff ? thread : "visitor"} onSubmit={submit} method="post">
        {staff ? (
          <input type="hidden" name="thread" value={thread} />
        ) : (
          <input
            readOnly={busy}
            aria-label="Email"
            type="email"
            name="email"
            placeholder="Email for replies (optional)"
          />
        )}
        <textarea
          name="body"
          readOnly={busy}
          aria-label="Message"
          required
          maxLength={1500}
          placeholder="Write a message…"
        />
        <button
          type="submit"
          className="chat-send"
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? (
            <LoaderCircle
              className="chat-spinner"
              size={18}
              aria-hidden="true"
            />
          ) : (
            <Send size={18} aria-hidden="true" />
          )}
          {busy ? "Sending..." : "Send message"}
        </button>
        <span role="status">{notice}</span>
      </form>
    </div>
  );
}
