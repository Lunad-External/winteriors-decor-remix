import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { ProjectHighlights } from "./ProjectHighlights";
import { storageProjectsQuery } from "@/lib/public-data.queries";

vi.mock("@/lib/public-data.functions", () => ({}));
vi.mock("react-router-dom", () => ({ Link: ({ to, ...p }: any) => <a href={to} {...p} /> }));
vi.mock("gsap", () => ({ gsap: { registerPlugin: () => {}, context: () => ({ revert: () => {} }) } }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: {} }));
vi.mock("@/hooks/useSiteContent", () => ({ useSiteContent: () => ({ get: (_k: string, f: string) => f }) }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ isAdmin: false }) }));
vi.mock("@/components/common/EditableText", () => ({ EditableText: () => null }));
vi.mock("@/components/common/EditableLink", () => ({ EditableLink: () => null }));

it("server HTML holds the project links and hydrates cleanly", async () => {
  const client = new QueryClient();
  client.setQueryData(storageProjectsQuery.queryKey, [
    { id: "etihad-rail", title: "Etihad Rail", category: "Offices", coverImage: "/drive-image/a" },
  ] as any);
  const tree = (
    <QueryClientProvider client={client}>
      <ProjectHighlights />
    </QueryClientProvider>
  );
  const el = document.body.appendChild(document.createElement("div"));
  el.innerHTML = renderToString(tree);
  expect(el.innerHTML).toContain('href="/projects/etihad-rail"');

  const errors: unknown[] = [];
  await act(async () => {
    hydrateRoot(el, tree, { onRecoverableError: (e) => errors.push(e) });
  });
  expect(errors).toEqual([]);
});
