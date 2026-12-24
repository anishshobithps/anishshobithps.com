import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as viewResume } from "@/app/api/resume/route";
import { RESUME_CACHE_TAG } from "@/lib/resume";

function stubRelease() {
  const fetchMock = vi.fn(
    async () => new Response("%PDF-", { headers: { etag: '"v44"' } }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("resume caching", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("makes the CDN and browsers revalidate, so a refresh shows at once", async () => {
    stubRelease();
    const res = await viewResume();

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=0, must-revalidate",
    );
    expect(res.headers.get("etag")).toBe('"v44"');
  });

  it("keeps the hourly tagged copy that the admin button clears", async () => {
    const fetchMock = stubRelease();
    await viewResume();

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      next: { revalidate: 3600, tags: [RESUME_CACHE_TAG] },
      signal: expect.any(AbortSignal),
    });
  });
});
