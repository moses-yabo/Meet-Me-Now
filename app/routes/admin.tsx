import { Form, redirect } from "react-router";
import {
  requireAdmin,
  identity,
  sessions,
  history,
  send,
} from "../services.server";
import Chat from "../Chat";
import { catalog, publish } from "../projects.server";
import ProjectEditor from "../ProjectEditor";
import type { Route } from "./+types/admin";
export const middleware = [requireAdmin];
export async function loader() {
  return { messages: await history().catch(() => null), ...(await catalog()) };
}
export async function action({ request }: Route.ActionArgs) {
  if (new URL(request.url).searchParams.has("logout")) {
    const { session } = await identity(request.headers.get("Cookie"));
    return redirect("/", {
      headers: { "Set-Cookie": await sessions.destroySession(session) },
    });
  }
  if (new URL(request.url).searchParams.has("project"))
    return publish(await request.formData());
  return send(request, true);
}
export default function Admin({ loaderData }: Route.ComponentProps) {
  return (
    <main>
      <Form method="post" action="/admin?logout">
        <button>Sign out</button>
      </Form>
      <h1>Inbox</h1>
      <Chat staff messages={loaderData.messages} />
      <ProjectEditor
        projects={loaderData.projects}
        available={loaderData.available}
      />
    </main>
  );
}
