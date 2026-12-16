import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/$")({
  loader: () => {
    throw notFound();
  },
  component: NotFound,
});
