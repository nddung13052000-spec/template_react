import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createRouter,
  createRootRoute,
} from "@tanstack/react-router";
import CustomizeMetricsPage from "./CustomizeMetricsPage";

// Mock data
const mockMetricsData = {
  personal: {
    collapseView: [
      { id: "fyc", label: "FYC" },
      { id: "nsc", label: "NSC" },
      { id: "net-afyp", label: "Net AFYP" },
    ],
    expandView: [
      { id: "hp-net-afyp", label: "H&P Net AFYP" },
      { id: "life-case", label: "Life Case" },
    ],
  },
  team: {
    collapseView: [
      { id: "team-net-afyp", label: "Team Net AFYP" },
      { id: "team-active-agent", label: "Active Agent" },
    ],
    expandView: [{ id: "team-fyc", label: "Team FYC" }],
  },
};

// Helper để tạo router cho test
function createTestRouter(initialSearch: Record<string, string> = {}) {
  const rootRoute = createRootRoute({
    component: () => <CustomizeMetricsPage />,
  });

  const searchString = new URLSearchParams(initialSearch).toString();

  return createRouter({
    routeTree: rootRoute,
    history: {
      location: {
        pathname: "/customize-metrics",
        search: searchString ? `?${searchString}` : "",
        hash: "",
        href: "/customize-metrics",
        state: {
          __TSR_index: 0,
        },
      },
      length: 1,
      subscribers: new Set(),
      canGoBack: () => false,
      flush: vi.fn(),
      destroy: vi.fn(),
      onUpdate: vi.fn(),
      subscribe: () => () => {},
      push: vi.fn(),
      replace: vi.fn(),
      go: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      createHref: (href: string) => href,
      block: () => () => {},
    } as any,
  });
}

// Helper để render component với providers
async function renderWithProviders(initialSearch: Record<string, string> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  const router = createTestRouter(initialSearch);

  const renderResult = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return {
    ...renderResult,
    queryClient,
    router,
  };
}

// Helper set error state
function setQueryError(queryClient: QueryClient) {
  const query = queryClient.getQueryCache().find({
    queryKey: ["customize-metrics"],
  });

  query?.setState({
    status: "error",
    fetchStatus: "idle",
    error: new Error("Failed"),
    data: undefined,
    dataUpdateCount: 0,
    dataUpdatedAt: 0,
    errorUpdateCount: 1,
    errorUpdatedAt: Date.now(),
    fetchFailureCount: 1,
    fetchFailureReason: new Error("Failed"),
    fetchMeta: null,
    isInvalidated: false,
  } as any);
}

describe("CustomizeMetricsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render loading state initially", async () => {
    const { findByText } = await renderWithProviders();
    expect(await findByText("Loading metrics...")).toBeDefined();
  });

  it("should render metrics after loading", async () => {
    const { findByText, queryClient } = await renderWithProviders();
    queryClient.setQueryData(["customize-metrics"], mockMetricsData);

    expect(await findByText("FYC")).toBeDefined();
  });

  it("should render error state", async () => {
    const { findByText, queryClient } = await renderWithProviders();

    queryClient.setQueryData(["customize-metrics"], undefined);
    setQueryError(queryClient);

    expect(await findByText("Failed to load metrics.")).toBeDefined();
  });

  it("should render tabs", async () => {
    const { findByRole, queryClient } = await renderWithProviders();
    queryClient.setQueryData(["customize-metrics"], mockMetricsData);

    expect(await findByRole("tab", { name: "Personal" })).toBeDefined();
    expect(await findByRole("tab", { name: "Team" })).toBeDefined();
  });

  it("should show team view when view=team", async () => {
    const { findByText, queryClient } = await renderWithProviders({
      view: "team",
    });
    queryClient.setQueryData(["customize-metrics"], mockMetricsData);

    expect(await findByText("Team Net AFYP")).toBeDefined();
  });

  it("should render groups", async () => {
    const { findByText, queryClient } = await renderWithProviders();
    queryClient.setQueryData(["customize-metrics"], mockMetricsData);

    expect(await findByText("Collapse View")).toBeDefined();
    expect(await findByText("Expand View")).toBeDefined();
  });

  it("should disable submit when loading", async () => {
    const { findByRole } = await renderWithProviders();

    const submitButton = await findByRole("button", { name: "Submit" });
    expect((submitButton as HTMLButtonElement).disabled).toBe(true);
  });

  it("should disable submit when no changes", async () => {
    const { findByRole, queryClient } = await renderWithProviders();
    queryClient.setQueryData(["customize-metrics"], mockMetricsData);

    const submitButton = await findByRole("button", { name: "Submit" });
    expect((submitButton as HTMLButtonElement).disabled).toBe(true);
  });

  it("should handle empty data", async () => {
    const { findByText, queryClient } = await renderWithProviders();
    queryClient.setQueryData(["customize-metrics"], {
      personal: { collapseView: [], expandView: [] },
      team: { collapseView: [], expandView: [] },
    });

    expect(await findByText("Collapse View")).toBeDefined();
  });

  it("should render back button", async () => {
    const { findByRole } = await renderWithProviders();

    expect(await findByRole("button", { name: /back/i })).toBeDefined();
  });
});
