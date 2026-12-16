import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { StatsSection } from "./StatsSection";

vi.mock("@/hooks/useSiteContent", () => ({
  useSiteContent: () => ({ get: (_k: string, f: string) => f, getNum: (_k: string, f: number) => f }),
}));
vi.mock("@/components/common/EditableText", () => ({ EditableText: () => null }));

it("server HTML holds the final stat numbers, not 0", () => {
  const html = renderToString(<StatsSection />).replace(/<!-- -->/g, "");
  for (const value of ["17+", "600+", "40+", "100%"]) expect(html).toContain(`<span>${value}</span>`);
});
