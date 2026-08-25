import { describe, expect, it } from "vitest";

import { POST } from "./route";

describe("POST /api/tutor", () => {
  it("returns a quiz-oriented tutor reply", async () => {
    const res = await POST(
      new Request("http://local/api/tutor", {
        method: "POST",
        body: JSON.stringify({
          mode: "quiz",
          message: "quiz me on algebra",
          profile: {
            displayName: "Ada",
            stage: "secondary",
            targetExams: ["JAMB"],
            subjects: ["Mathematics"],
            weakTopics: [{ subject: "Mathematics", topic: "Algebra" }],
          },
        }),
      }),
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({
      title: "Quick algebra check",
      chips: ["JAMB", "Mathematics", "Algebra"],
    });
  });

  it("rejects an invalid mode", async () => {
    const res = await POST(
      new Request("http://local/api/tutor", {
        method: "POST",
        body: JSON.stringify({
          mode: "bad-mode",
          message: "hello",
          profile: null,
        }),
      }),
    );

    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toMatchObject({
      message: "bad tutor mode",
    });
  });
});
