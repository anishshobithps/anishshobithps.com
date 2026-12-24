import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { LinksPanel } from "@/app/admin/links/panel";

const actions = vi.hoisted(() => ({
  createLink: vi.fn(async (_values: unknown) => ({ success: true as const })),
}));

vi.mock("@/app/admin/links/actions", () => ({
  getAdminLinks: async () => [],
  createLink: actions.createLink,
  updateLink: vi.fn(),
  toggleLinkEnabled: vi.fn(),
  deleteLink: vi.fn(),
}));
vi.mock("@/lib/toast", () => ({ toast: { success: () => {} }, toastError: () => {} }));

const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;

async function openForm() {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LinksPanel />
    </QueryClientProvider>,
  );
  await user.click(screen.getAllByText("Add Link")[0]!);
  return user;
}

describe("LinksPanel path fields", () => {
  beforeEach(() => actions.createLink.mockClear());

  test("hyphens can be typed in the primary path and an alias", async () => {
    const user = await openForm();

    fireEvent.change(field("Target URL"), { target: { value: "https://example.com" } });
    await user.type(field("Tag (optional)"), "a-b");
    await user.type(field("Slug (required)"), "c-d-e");
    await user.click(screen.getByText("Add alias"));
    await user.type(field("Alias slug"), "f-g");
    await user.click(screen.getByText("Save"));

    await waitFor(() => expect(actions.createLink).toHaveBeenCalledOnce());
    expect(actions.createLink.mock.calls[0]?.[0]).toMatchObject({
      primary: { tag: "a-b", slug: "c-d-e" },
      aliases: [{ tag: "a-b", slug: "f-g" }],
    });
  });

  test("a leftover trailing hyphen is removed when the field loses focus", async () => {
    const user = await openForm();

    await user.type(field("Slug (required)"), "A b-");
    expect(field("Slug (required)").value).toBe("a-b-");
    await user.tab();
    expect(field("Slug (required)").value).toBe("a-b");
  });
});
