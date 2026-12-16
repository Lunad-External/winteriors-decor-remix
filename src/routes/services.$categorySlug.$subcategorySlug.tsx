import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { getSubcategoryBySlug } from "@/data/serviceHierarchy";
import { cardLinks } from "@/data/servicePages/cardLinks";
import ServiceSubcategory from "@/pages/ServiceSubcategory";
import { absoluteUrl } from "@/lib/seo";

// Service pages the site links to that the SEO team has not written yet.
const PLANNED = new Set(Object.values(cardLinks).flatMap((links) => Object.values(links)));

export const Route = createFileRoute("/services/$categorySlug/$subcategorySlug")({
  loader: ({ params }) => {
    const { categorySlug, subcategorySlug } = params;
    if (getSubcategoryBySlug(categorySlug, subcategorySlug)) return;
    // Temporary (302): the redirect stops by itself when the page is added to serviceHierarchy.
    if (PLANNED.has(`/services/${categorySlug}/${subcategorySlug}`)) {
      throw redirect({ to: "/services/$categorySlug", params: { categorySlug }, statusCode: 302 });
    }
    throw notFound();
  },
  head: ({ params }) => {
    const url = absoluteUrl(`/services/${params.categorySlug}/${params.subcategorySlug}`);
    const title = params.subcategorySlug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const parent = params.categorySlug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      meta: [
        { title: `${title} | ${parent} Services — Winteriors Decor` },
        {
          name: "description",
          content: `Expert ${title.toLowerCase()} as part of our ${parent.toLowerCase()} offering — commercial interior design and turnkey fit-out by Winteriors Decor LLC in Dubai & the UAE.`,
        },
        { property: "og:title", content: `${title} | ${parent} — Winteriors Decor` },
        {
          property: "og:description",
          content: `Specialist ${title.toLowerCase()} services for commercial projects across Dubai, Abu Dhabi and the UAE.`,
        },
        {
          property: "og:url",
          content: url,
        },
      ],
      links: [
        {
          rel: "canonical",
          href: url,
        },
      ],
    };
  },
  component: ServiceSubcategory,
});
