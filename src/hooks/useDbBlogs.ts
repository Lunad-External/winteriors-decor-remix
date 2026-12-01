import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DbBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  slider_images: string[] | null;
  keywords: string[] | null;
  external_url: string | null;
  published_date: string | null;
  display_order: number | null;
  is_published: boolean;
}

export const dbBlogsQuery = queryOptions({
  queryKey: ["db-blogs"],
  queryFn: async (): Promise<DbBlog[]> => {
    const { data, error } = await (supabase as any)
      .from("blogs")
      .select("id, title, slug, excerpt, image_url, slider_images, published_date, display_order, is_published")
      .eq("is_published", true)
      .order("display_order", { ascending: false });
    if (error) throw error;
    return (data || []) as DbBlog[];
  },
  staleTime: 60_000,
});

export const dbBlogQuery = (slug: string) =>
  queryOptions({
    queryKey: ["db-blog", slug],
    queryFn: async (): Promise<DbBlog | null> => {
      const { data, error } = await (supabase as any)
        .from("blogs")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return (data as DbBlog) || null;
    },
    enabled: !!slug,
    staleTime: 60_000,
  });

export function useDbBlogs() {
  const q = useQuery(dbBlogsQuery);
  return { blogs: q.data || [], loading: q.isLoading };
}

export function useDbBlog(slug: string) {
  const q = useQuery(dbBlogQuery(slug));
  return { blog: q.data ?? null, loading: q.isLoading };
}
