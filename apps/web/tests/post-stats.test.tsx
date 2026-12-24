import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  EngagementSection,
  PostStatsRow,
} from "@/app/(site)/blog/[[...slug]]/_components/post-stats";
import { queryKeys } from "@/lib/query/keys";

vi.mock("@/app/(site)/blog/[[...slug]]/_components/post-engagement", () => ({
  PostEngagement: () => <p>loaded comments</p>,
}));
vi.mock("@/components/shared/site-auth", () => ({
  useSiteAuth: () => ({ user: null, isLoaded: true }),
}));
vi.mock("@/lib/analytics/events", () => ({ track: () => {} }));

const bundle = {
  stats: { reads: 7, commentCount: 0 },
  comments: { comments: [], total: 0, viewerId: null },
  reactions: { counts: {}, userMood: null },
};

afterEach(() => vi.unstubAllGlobals());

describe("post data", () => {
  test("a failed refresh keeps what already loaded", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () =>
      calls++ === 0
        ? Response.json(bundle)
        : new Response(null, { status: 500 }),
    );
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <PostStatsRow slug="/blog/post" />
        <EngagementSection slug="/blog/post" />
      </QueryClientProvider>,
    );
    expect(await screen.findByText("loaded comments")).toBeTruthy();

    await act(async () => {
      await client.refetchQueries({
        queryKey: queryKeys.postData("/blog/post"),
      });
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(client.getQueryState(queryKeys.postData("/blog/post"))?.status).toBe(
      "error",
    );
    expect(screen.getByText("loaded comments")).toBeTruthy();
    expect(screen.getByText(/7\s*reads/)).toBeTruthy();
  });
});
