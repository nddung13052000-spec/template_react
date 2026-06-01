import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import App from "./App";
import CustomizeMetricsPage from "./screens/CustomizeMetricsPage";

type HomeSearch = {
  sa?: string;
};

function RootLayout() {
  return <Outlet />;
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: App,
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    sa: typeof search.sa === "string" ? search.sa : undefined,
  }),
});

const customizeMetricsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/customize-metrics",
  component: CustomizeMetricsPage,
});

const routeTree = rootRoute.addChildren([homeRoute, customizeMetricsRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
