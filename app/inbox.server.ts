import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import type { receiveReply } from "./services.server";

export async function parseReply(source: Buffer) {
  const mail = await simpleParser(source, {
    skipHtmlToText: true,
    skipTextToHtml: true,
  });
  const to = [mail.to].flat().flatMap((group) => group?.value ?? []);
  const from = mail.from?.value ?? [];
  if (
    to.length !== 1 ||
    from.length !== 1 ||
    !to[0].address ||
    !from[0].address ||
    !mail.messageId ||
    !mail.text
  )
    return;
  return {
    to: to[0].address,
    from: from[0].address,
    id: mail.messageId,
    text: mail.text,
    headers: mail.headers,
  };
}

export function startInbox(address: string, receive: typeof receiveReply) {
  const env = process.env;
  let validity: bigint | undefined;
  let next = 0;
  async function poll() {
    const client = new ImapFlow({
      host: env.IMAP_HOST!,
      port: Number(env.IMAP_PORT || 993),
      secure: true,
      auth: { user: env.IMAP_USER!, pass: env.IMAP_PASSWORD! },
      logger: false,
    });
    client.on("error", () => client.close());
    try {
      await client.connect();
      const box = await client.mailboxOpen("INBOX", { readOnly: true });
      if (validity !== box.uidValidity) {
        next = 0;
        validity = box.uidValidity;
      }
      const end = box.uidNext;
      if (box.exists && end > next) {
        const ids = await client.search(
          {
            to: address.split("@")[0] + "+",
            smaller: 1048576,
            since: new Date(Date.now() - 30 * 86400000),
            uid: (next || 1) + ":" + (end - 1),
          },
          { uid: true },
        );
        if (!ids) throw Error("IMAP search failed");
        for (const uid of ids.sort((a, b) => a - b)) {
          const message = await client.fetchOne(
            String(uid),
            { source: true },
            { uid: true },
          );
          if (message && message.source) {
            const reply = await parseReply(message.source);
            if (reply) await receive(reply);
          }
          next = uid + 1;
        }
      }
      next = end;
    } finally {
      client.close();
    }
  }
  async function run() {
    try {
      await poll();
    } catch {
      console.warn(
        "Chat inbox sync failed. Check IMAP and MongoDB settings. Retrying in 30 seconds.",
      );
    }
    setTimeout(run, 30000).unref();
  }
  void run();
}
