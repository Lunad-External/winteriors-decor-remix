import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ServiceLanding } from "./ServiceLanding";
import type { ServicePage } from "@/data/servicePages";

vi.mock("@/lib/public-data.queries", () => ({
  siteContentQuery: {
    queryKey: ["site-content"],
    queryFn: () => new Promise<Record<string, string>>(() => {}),
  },
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ isAdmin: false }),
}));

const page: ServicePage = {
  slug: "test-service",
  meta: [{ title: "Test Service | Winteriors Decor" }],
  canonical: "https://www.winteriorsdecor.com/services/test-service",
  jsonLd: null,
  quote: null,
  body: [
    ["h1", {}, "Static service content"],
    ["img", { src: "test-image.jpg", alt: "Test service image" }],
  ],
};

describe("ServiceLanding SSR", () => {
  it("renders bundled content while CMS content is still pending", () => {
    const queryClient = new QueryClient();
    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <ServiceLanding page={page} />
      </QueryClientProvider>,
    );

    expect(html).toContain("Static service content");
    expect(html).toContain('src="test-image.jpg"');
  });
});
