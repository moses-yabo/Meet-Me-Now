import { readFile } from "node:fs/promises";
export async function loader() {
  const file = await readFile(process.env.CV_PATH || "cv.pdf").catch(
    () => null,
  );
  if (!file) throw new Response("CV unavailable", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="CV.pdf"',
    },
  });
}
