import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => authMock(),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ host: "example.com" }),
}));
vi.mock("@clerk/nextjs", () => ({
  SignInButton: ({ children }: { children: React.ReactNode }) => children,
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

  it("shows the sign-in options when signed out", async () => {
    authMock.mockResolvedValue({ userId: null });

    render(await LandingHero());

    expect(screen.getByText("Continue with Google")).toBeInTheDocument();
    expect(screen.getByText("Continue with email")).toBeInTheDocument();
    expect(screen.queryByText("Proceed to dashboard")).not.toBeInTheDocument();
  });

  it("shows a proceed-to-dashboard link when already signed in, with no auto-redirect", async () => {
    authMock.mockResolvedValue({ userId: "user_123" });

    render(await LandingHero());

    const link = screen.getByText("Proceed to dashboard");
    expect(link).toBeInTheDocument();
    expect(link.closest("a")).toHaveAttribute("href", "//app.example.com");
    expect(screen.queryByText("Continue with Google")).not.toBeInTheDocument();
  });

  it("hides the sign-in legal copy once signed in", async () => {
    authMock.mockResolvedValue({ userId: "user_123" });

    render(await LandingHero());

    expect(screen.queryByText(/Privacy Policy/)).not.toBeInTheDocument();
  });
});
