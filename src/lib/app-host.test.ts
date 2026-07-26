import { describe, expect, it } from "vitest";

import { toAppHost } from "./app-host";

describe("toAppHost", () => {
  it("prepends app. to the apex domain", () => {
    expect(toAppHost("example.com")).toBe("app.example.com");
  });

  it("strips www. instead of doubling it up", () => {
    expect(toAppHost("www.example.com")).toBe("app.example.com");
  });

  it("is a no-op when already on the app subdomain", () => {
    expect(toAppHost("app.example.com")).toBe("app.example.com");
  });

  it("preserves a port suffix", () => {
    expect(toAppHost("localhost:3030")).toBe("app.localhost:3030");
  });

  it("is case-insensitive", () => {
    expect(toAppHost("WWW.EXAMPLE.COM")).toBe("app.example.com");
  });
});
