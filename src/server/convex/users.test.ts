/// <reference types="vite/client" />
// @vitest-environment edge-runtime
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

describe("users.upsert", () => {
  it("creates a new user keyed off the caller's identity, not client input", async () => {
    const t = convexTest(schema, modules);
    const asAda = t.withIdentity({ subject: "clerk_ada" });

    const id = await asAda.mutation(api.users.upsert, {
      name: "Ada",
      email: "ada@example.com",
      image: "https://img/ada.png",
    });

    const stored = await t.run((ctx) => ctx.db.get(id));
    expect(stored).toMatchObject({
      clerkId: "clerk_ada",
      name: "Ada",
      email: "ada@example.com",
      image: "https://img/ada.png",
    });
  });

  it("patches the existing row for a repeat sign-in instead of duplicating it", async () => {
    const t = convexTest(schema, modules);
    const asAda = t.withIdentity({ subject: "clerk_ada" });

    const firstId = await asAda.mutation(api.users.upsert, {
      name: "Ada",
      email: "ada@old.com",
    });
    const secondId = await asAda.mutation(api.users.upsert, {
      name: "Ada Lovelace",
      email: "ada@new.com",
      image: "https://img/ada2.png",
    });

    expect(secondId).toBe(firstId);
    const all = await t.run((ctx) => ctx.db.query("users").collect());
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@new.com",
      image: "https://img/ada2.png",
    });
  });

  it("keeps two identities as two separate rows", async () => {
    const t = convexTest(schema, modules);
    await t.withIdentity({ subject: "clerk_ada" }).mutation(api.users.upsert, {
      name: "Ada",
      email: "ada@example.com",
    });
    await t.withIdentity({ subject: "clerk_mina" }).mutation(api.users.upsert, {
      name: "Mina",
      email: "mina@example.com",
    });

    const all = await t.run((ctx) => ctx.db.query("users").collect());
    expect(all.map((u) => u.clerkId).sort()).toEqual(["clerk_ada", "clerk_mina"]);
  });

  it("rejects an unauthenticated call instead of writing an orphaned row", async () => {
    const t = convexTest(schema, modules);

    await expect(
      t.mutation(api.users.upsert, { name: "Nobody", email: "nobody@example.com" }),
    ).rejects.toThrow();
    await expect(t.run((ctx) => ctx.db.query("users").collect())).resolves.toEqual([]);
  });

  it("cannot be tricked into overwriting another user via mismatched payload fields", async () => {
    const t = convexTest(schema, modules);
    await t.withIdentity({ subject: "clerk_victim" }).mutation(api.users.upsert, {
      name: "Victim",
      email: "victim@example.com",
    });

    // An attacker authenticated as themself can only ever touch their own row -
    // there is no clerkId field in args left to spoof.
    await t.withIdentity({ subject: "clerk_attacker" }).mutation(api.users.upsert, {
      name: "Victim",
      email: "victim@example.com",
    });

    const all = await t.run((ctx) => ctx.db.query("users").collect());
    expect(all).toHaveLength(2);
    expect(all.map((u) => u.clerkId).sort()).toEqual(["clerk_attacker", "clerk_victim"]);
  });
});

describe("users.me", () => {
  it("returns null when signed out", async () => {
    const t = convexTest(schema, modules);
    await expect(t.query(api.users.me, {})).resolves.toBeNull();
  });

  it("returns null for a signed-in identity that never synced a user row", async () => {
    const t = convexTest(schema, modules);
    await expect(
      t.withIdentity({ subject: "clerk_ghost" }).query(api.users.me, {}),
    ).resolves.toBeNull();
  });

  it("returns the caller's own row after upsert", async () => {
    const t = convexTest(schema, modules);
    const asAda = t.withIdentity({ subject: "clerk_ada" });
    await asAda.mutation(api.users.upsert, { name: "Ada", email: "ada@example.com" });

    const me = await asAda.query(api.users.me, {});
    expect(me).toMatchObject({ clerkId: "clerk_ada", name: "Ada" });
  });
});
