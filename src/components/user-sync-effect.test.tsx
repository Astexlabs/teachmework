import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const useUserMock = vi.fn();
const useMutationMock = vi.fn();

vi.mock("@clerk/nextjs", () => ({
  useUser: () => useUserMock(),
}));
vi.mock("convex/react", () => ({
  useMutation: () => useMutationMock(),
}));

import { UserSyncEffect } from "./user-sync-effect";

describe("UserSyncEffect", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("does nothing while clerk is still loading", () => {
    useUserMock.mockReturnValue({ isLoaded: false, user: null });
    const upsert = vi.fn();
    useMutationMock.mockReturnValue(upsert);

    render(<UserSyncEffect />);

    expect(upsert).not.toHaveBeenCalled();
  });

  it("does nothing once loaded but signed out", () => {
    useUserMock.mockReturnValue({ isLoaded: true, user: null });
    const upsert = vi.fn();
    useMutationMock.mockReturnValue(upsert);

    render(<UserSyncEffect />);

    expect(upsert).not.toHaveBeenCalled();
  });

  it("syncs the signed-in user's profile fields, no clerkId leaked from the client", () => {
    useUserMock.mockReturnValue({
      isLoaded: true,
      user: {
        id: "user_123",
        fullName: "Ada Lovelace",
        firstName: "Ada",
        primaryEmailAddress: { emailAddress: "ada@example.com" },
        imageUrl: "https://img/ada.png",
      },
    });
    const upsert = vi.fn();
    useMutationMock.mockReturnValue(upsert);

    render(<UserSyncEffect />);

    expect(upsert).toHaveBeenCalledTimes(1);
    expect(upsert).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      image: "https://img/ada.png",
    });
  });

  it("falls back to first name and empty email when clerk profile fields are missing", () => {
    useUserMock.mockReturnValue({
      isLoaded: true,
      user: {
        id: "user_456",
        fullName: null,
        firstName: "Mina",
        primaryEmailAddress: null,
        imageUrl: undefined,
      },
    });
    const upsert = vi.fn();
    useMutationMock.mockReturnValue(upsert);

    render(<UserSyncEffect />);

    expect(upsert).toHaveBeenCalledWith({
      name: "Mina",
      email: "",
      image: undefined,
    });
  });

  it("falls back to 'User' when both name fields are missing", () => {
    useUserMock.mockReturnValue({
      isLoaded: true,
      user: {
        id: "user_789",
        fullName: null,
        firstName: null,
        primaryEmailAddress: null,
        imageUrl: undefined,
      },
    });
    const upsert = vi.fn();
    useMutationMock.mockReturnValue(upsert);

    render(<UserSyncEffect />);

    expect(upsert).toHaveBeenCalledWith({
      name: "User",
      email: "",
      image: undefined,
    });
  });
});
