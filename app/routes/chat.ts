import { identity, loadChat, send } from "../services.server";

function unavailable() {
  return Response.json(
    { error: "Chat is temporarily unavailable." },
    { status: 503 },
  );
}
async function handle(request: Request, posting: boolean) {
  const staff = new URL(request.url).searchParams.has("staff");
  const session = await identity(request.headers.get("Cookie"));
  if (!session.id || (staff && !session.admin))
    return Response.json(
      { error: "Session expired. Reload to reconnect." },
      { status: 401 },
    );
  try {
    if (posting) {
      if (request.method !== "POST") return new Response(null, { status: 405 });
      return Response.json(await send(request, staff));
    }
    const messages = await loadChat(staff ? undefined : session.id);
    return messages === null ? unavailable() : Response.json(messages);
  } catch {
    console.error("[chat] request failed", request.method);
    return unavailable();
  }
}
export const loader = ({ request }: { request: Request }) =>
  handle(request, false);
export const action = ({ request }: { request: Request }) =>
  handle(request, true);
