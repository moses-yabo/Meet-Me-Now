import { Form, redirect } from "react-router";
import { sessions, validPassword } from "../services.server";
import { randomUUID } from "node:crypto";
import type { Route } from "./+types/login";
export async function action({ request }: Route.ActionArgs) {
  if (!validPassword((await request.formData()).get("password")))
    return "Sign-in failed";
  const session = await sessions.getSession();
  session.set("id", randomUUID());
  session.set("until", Date.now() + 28800000);
  return redirect("/admin", {
    headers: { "Set-Cookie": await sessions.commitSession(session) },
  });
}
export default function Login({ actionData }: Route.ComponentProps) {
  return (
    <main>
      <h1>Administrator</h1>
      <Form method="post">
        <input
          type="password"
          name="password"
          required
          placeholder="Password"
          aria-label="Password"
        />
        <button>Sign in</button>
        {actionData}
      </Form>
    </main>
  );
}
