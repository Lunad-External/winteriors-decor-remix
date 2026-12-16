import { createFileRoute, notFound } from "@tanstack/react-router";
import BlogDetail from "@/pages/BlogDetail";
import { blogs, resolveBlogImageUrl } from "@/data/blogs";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import { dbBlogQuery } from "@/hooks/useDbBlogs";

export const Route = createFileRoute("/blogs/$slug")({
  loader: async ({ context, params }) => {
    // undefined = database failed, null = no such blog. Only the second is a 404.
    const blog = await context.queryClient
      .ensureQueryData(dbBlogQuery(params.slug))
      .catch(() => undefined);
    if (blog === null && !blogs.some((b) => b.slug === params.slug)) throw notFound();
    return blog ?? null;
  },
  head: ({ params, loaderData }) => {
    const staticBlog = blogs.find((b) => b.slug === params.slug);
    const blog = loaderData
      ? {
          title: loaderData.title,
          excerpt: loaderData.excerpt ?? staticBlog?.excerpt,
          image: loaderData.slider_images?.[0] || loaderData.image_url || staticBlog?.image,
          date: loaderData.published_date || staticBlog?.date,
        }
      : staticBlog;
    const title = blog?.title ??
      params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const description = blog?.excerpt ??
      `${title} — insights on interior design and fit-out from Winteriors Decor LLC.`;
    const url = absoluteUrl(`/blogs/${params.slug}`);
    const src = resolveBlogImageUrl(blog?.image);
    // Inline data: images cannot be a share image.
    const image = src && !src.startsWith("data:") ? new URL(src, SITE_URL).href : undefined;
    const isoDate = blog?.date ? new Date(blog.date).toISOString() : undefined;

    const meta: Array<Record<string, string>> = [
      { title: `${title} | Winteriors Decor Blog` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
    ];
    if (image) {
      meta.push({ property: "og:image", content: image });
      meta.push({ name: "twitter:image", content: image });
    }

    const jsonLd: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Winteriors Decor LLC" },
      publisher: {
        "@type": "Organization",
        name: "Winteriors Decor LLC",
        logo: { "@type": "ImageObject", url: absoluteUrl("/favicon.png") },
      },
    };
    if (image) jsonLd.image = image;
    if (isoDate && !Number.isNaN(new Date(blog!.date).getTime())) {
      jsonLd.datePublished = isoDate;
    }

    return {
      meta,
      links: [{ rel: "canonical", href: url }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(jsonLd) },
      ],
    };
  },
  component: BlogDetail,
});
