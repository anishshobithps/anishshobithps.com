import { getTableName } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { blogComments } from "@repo/db/schema";

describe("blog comment threads", () => {
  it("keeps other people's replies when a parent comment is erased", () => {
    const selfReference = getTableConfig(blogComments).foreignKeys.find(
      (key) => getTableName(key.reference().foreignTable) === "blog_comments",
    );

    expect(selfReference?.onDelete).toBe("set null");
  });
});
