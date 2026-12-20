import { index, route, type RouteConfig } from "@react-router/dev/routes";
export default [
  index("routes/home.tsx"),
  route("projects/:slug", "routes/project.tsx"),
  route("admin", "routes/admin.tsx"),
  route("login", "routes/login.tsx"),
  route("chat", "routes/chat.ts"),
  route("cv", "routes/cv.ts"),
] satisfies RouteConfig;
