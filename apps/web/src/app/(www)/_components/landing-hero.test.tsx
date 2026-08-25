import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => authMock(),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ host: "example.com" }),
}));
vi.mock("next/font/google", () => ({
  Faculty_Glyphic: () => ({ className: "faculty-glyphic" }),
}));
vi.mock("@hugeicons/react", () => ({
  HugeiconsIcon: () => null,
}));
vi.mock("@hugeicons/core-free-icons", () => ({
  AppleIcon: {},
}));

import LandingHero from "./landing-hero";

describe("LandingHero", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("sends signed-out visitors at the app, where the proxy asks them to sign in", async () => {
    authMock.mockResolvedValue({ userId: null });

    render(await LandingHero());

    const cta = screen.getByText("Start learning");
    expect(cta.closest("a")).toHaveAttribute("href", "//app.example.com");
    expect(screen.queryByText("Proceed to dashboard")).not.toBeInTheDocument();
  });

  it("shows a proceed-to-dashboard link when already signed in, with no auto-redirect", async () => {
    authMock.mockResolvedValue({ userId: "user_123" });

    render(await LandingHero());

    const link = screen.getByText("Proceed to dashboard");
    expect(link).toBeInTheDocument();
    expect(link.closest("a")).toHaveAttribute("href", "//app.example.com");
    expect(screen.queryByText("Start learning")).not.toBeInTheDocument();
  });

  it("hides the sign-in legal copy once signed in", async () => {
    authMock.mockResolvedValue({ userId: "user_123" });

    render(await LandingHero());

    expect(screen.queryByText(/Privacy Policy/)).not.toBeInTheDocument();
  });
});
