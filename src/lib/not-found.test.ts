import { isNotFound } from "@tanstack/react-router";
import { expect, it, vi } from "vitest";
import { Route as ProjectRoute } from "@/routes/projects.$id";
import { Route as BlogRoute } from "@/routes/blogs.$slug";

vi.mock("@/pages/ProjectDetail", () => ({ default: () => null }));
vi.mock("@/pages/BlogDetail", () => ({ default: () => null }));
vi.mock("@/lib/public-data.functions", () => ({}));

const load = (route: any, params: object, data: () => Promise<unknown>) =>
  route.options.loader({ params, context: { queryClient: { ensureQueryData: data } } }).then(
    () => "found",
    (e: unknown) => (isNotFound(e) ? "404" : "error"),
  );
const down = () => Promise.reject(new Error("db down"));

it("unknown project is a 404, but a database failure is not", async () => {
  const list = async () => [{ id: "adio", title: "ADIO" }];
  expect(await load(ProjectRoute, { id: "nope" }, list)).toBe("404");
  expect(await load(ProjectRoute, { id: "adio" }, list)).toBe("found");
  expect(await load(ProjectRoute, { id: "adio" }, down)).toBe("found");
});

it("unknown blog is a 404, but a database failure is not", async () => {
  expect(await load(BlogRoute, { slug: "nope" }, async () => null)).toBe("404");
  expect(await load(BlogRoute, { slug: "nope" }, async () => ({ title: "x" }))).toBe("found");
  expect(await load(BlogRoute, { slug: "nope" }, down)).toBe("found");
});
