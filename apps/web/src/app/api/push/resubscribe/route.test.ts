import { beforeEach, describe, expect, it, vi } from "vitest";

const mutation = vi.fn().mockResolvedValue(null);
vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    mutation = mutation;
  },
}));

import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://local/api/push/resubscribe", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );

const full = {
  oldEndpoint: "https://push.example/old",
  endpoint: "https://push.example/new",
  p256dh: "p",
  auth: "a",
};

describe("POST /api/push/resubscribe", () => {
  beforeEach(() => {
    mutation.mockClear();
    process.env.NEXT_PUBLIC_CONVEX_URL = "https://convex.example";
  });

  it("moves the row to the new endpoint", async () => {
    const res = await post(full);

    expect(res.status).toBe(200);
    expect(mutation).toHaveBeenCalledWith(expect.anything(), full);
  });

  it("turns down a body missing the old endpoint", async () => {
    const res = await post({ ...full, oldEndpoint: "" });

    expect(res.status).toBe(400);
    expect(mutation).not.toHaveBeenCalled();
  });

  it("turns down junk", async () => {
    const res = await POST(
      new Request("http://local/api/push/resubscribe", { method: "POST", body: "not json" }),
    );

    expect(res.status).toBe(400);
  });
});
