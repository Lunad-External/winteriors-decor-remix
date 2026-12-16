import { createRouter } from "@tanstack/react-router";
import { QueryClient, dehydrate, hydrate } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";
import NotFound from "@/pages/NotFound";

function DefaultErrorComponent({ error }: { error: Error }) {
  console.error(error);
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-primary mb-3">Something went wrong</h1>
        <p className="text-muted-foreground mb-6">
          We hit an unexpected error. Please try again or head back home.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            className="px-5 py-2 bg-primary text-primary-foreground rounded"
            onClick={() => location.reload()}
          >
            Try again
          </button>
          <a className="px-5 py-2 border border-primary text-primary rounded" href="/">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const getRouter = () => {
  const queryClient = new QueryClient();
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: DefaultErrorComponent,
    defaultNotFoundComponent: NotFound,
    scrollRestoration: true,
    // Ship the server's query cache to the browser; otherwise useSuspenseQuery refetches
    // over XHR during hydration, and crawlers (Google) that fail those XHRs render a blank page.
    dehydrate: () => ({ queryState: dehydrate(queryClient) }),
    hydrate: (data: { queryState: ReturnType<typeof dehydrate> }) =>
      hydrate(queryClient, data.queryState),
  });

};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
