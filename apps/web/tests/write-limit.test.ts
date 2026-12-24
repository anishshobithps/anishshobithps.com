import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitComment } from "@/app/(site)/blog/[[...slug]]/actions";
import { submitGuestbookEntry } from "@/app/(site)/guestbook/actions";

const state = vi.hoisted(() => ({ comments: 0, entries: 0, writes: 0 }));

vi.mock("@repo/db", () => {
  const chain = (rows: unknown[]): unknown => {
    const node: unknown = new Proxy(function () {}, {
      get: (_target, key) =>
        key === "then"
          ? (resolve: (value: unknown) => void) => resolve(rows)
          : () => node,
    });
    return node;
  };
  return {
    db: {
      select: () => chain([{ id: 1 }]),
      insert: () => {
        state.writes += 1;
        return chain([{ id: 5 }]);
      },
      execute: async () => {
        state.writes += 1;
        return { rows: [{ id: 5, visits: 1 }] };
      },
      batch: async () => [
        [{ count: state.comments }],
        [{ count: state.entries }],
      ],
    },
  };
});
vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: "user_1" }),
  createClerkClient: () => ({}),
}));
vi.mock("next/cache", () => ({
  unstable_cache: (run: unknown) => run,
  updateTag: () => {},
  revalidatePath: () => {},
}));
vi.mock("@/lib/source", () => ({
  source: { getPages: () => [{ url: "/blog/post" }] },
}));

const submissions = [
  ["a comment", () => submitComment("/blog/post", "Nice post")],
  ["a guestbook message", () => submitGuestbookEntry("Hello there")],
] as const;

beforeEach(() => {
  Object.assign(state, { comments: 0, entries: 0, writes: 0 });
});

describe.each(submissions)("posting %s", (_name, submit) => {
  it("is allowed up to ten posts in ten minutes", async () => {
    Object.assign(state, { comments: 5, entries: 4 });

    await expect(submit()).resolves.toMatchObject({ success: true });
    expect(state.writes).toBe(1);
  });

  it("is refused after that, without a write", async () => {
    Object.assign(state, { comments: 6, entries: 4 });

    await expect(submit()).resolves.toEqual({
      success: false,
      error: "You're posting too quickly. Try again in a few minutes.",
    });
    expect(state.writes).toBe(0);
  });
});
