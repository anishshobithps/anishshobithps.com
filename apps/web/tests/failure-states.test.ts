import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getPostBundle,
  getReactions,
  submitReaction,
} from "@/app/(site)/blog/[[...slug]]/actions";
import { getGuestbookEntries } from "@/app/(site)/guestbook/actions";
import { resolveLink } from "@/lib/links";

const state = vi.hoisted(() => ({
  select: [] as unknown,
  batch: [] as unknown[],
  databaseDown: false,
  clerkDown: false,
  queries: 0,
}));

vi.mock("@repo/db", () => {
  const settle = (value: () => unknown) => {
    const chain: unknown = new Proxy(function () {}, {
      get: (_target, key) =>
        key === "then"
          ? (resolve: (v: unknown) => void, reject: (e: unknown) => void) => {
              state.queries += 1;
              if (state.databaseDown) reject(new Error("database down"));
              else resolve(value());
            }
          : () => chain,
      apply: () => chain,
    });
    return chain;
  };
  return {
    db: {
      select: () => settle(() => state.select),
      insert: () => settle(() => []),
      delete: () => settle(() => []),
      execute: () => settle(() => ({ rows: [] })),
      batch: async () => {
        state.queries += 1;
        if (state.databaseDown) throw new Error("database down");
        return state.batch;
      },
    },
  };
});
vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: null }),
  createClerkClient: () => ({
    users: {
      getUserList: async () => {
        if (state.clerkDown) throw new Error("clerk down");
        return { data: [] };
      },
    },
  }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({
  unstable_cache: (run: unknown) => run,
  updateTag: () => {},
  revalidatePath: () => {},
}));
vi.mock("@/lib/source", () => ({
  source: { getPages: () => [{ url: "/blog/post" }] },
}));

const row = {
  id: 1,
  parentId: null,
  clerkUserId: "user_1",
  message: "Hello",
  body: "Hello",
  isPinned: false,
  createdAt: new Date("2026-12-01"),
  likeCount: 0,
  likedByMe: false,
};

beforeEach(() => {
  vi.stubEnv("IP_HASH_SALT", "salt");
  vi.spyOn(console, "error").mockImplementation(() => {});
  Object.assign(state, {
    select: [{ id: 1 }],
    batch: [],
    databaseDown: false,
    clerkDown: false,
    queries: 0,
  });
});

describe("when the database is down", () => {
  beforeEach(() => {
    state.databaseDown = true;
  });

  it.each([
    ["the guestbook", () => getGuestbookEntries()],
    ["post data", () => getPostBundle("/blog/post")],
    ["reactions", () => getReactions("/blog/post")],
    ["a saved reaction", () => submitReaction("/blog/post", "good")],
    ["a short link", () => resolveLink("", "github")],
  ])("%s fails instead of looking empty", async (_name, run) => {
    await expect(run()).rejects.toThrow("database down");
  });

  it("answers a path that can't be a short link without a query", async () => {
    await expect(resolveLink("", "wp-login.php")).resolves.toBeNull();
    expect(state.queries).toBe(0);
  });
});

describe("when Clerk is down", () => {
  beforeEach(() => {
    state.clerkDown = true;
  });

  it("still loads the guestbook, without names", async () => {
    state.batch = [[row], [{ count: 1 }]];
    const { entries } = await getGuestbookEntries();

    expect(entries[0]?.message).toBe("Hello");
    expect(entries[0]?.user.name).toBe("Unknown User");
  });

  it("still loads comments, without names", async () => {
    state.batch = [{ rows: [{ reads: 1, comments: 1 }] }, [row], []];
    const { comments } = await getPostBundle("/blog/post");

    expect(comments.comments[0]?.body).toBe("Hello");
    expect(comments.comments[0]?.user.name).toBe("Unknown User");
  });
});
