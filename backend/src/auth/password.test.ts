import { describe, expect, it } from "vitest";
import { generateTemporaryPassword, hashPassword, verifyPassword } from "./password";

describe("password utilities", () => {
  it("hashes with argon2id and verifies matching and non-matching passwords", async () => {
    const hash = await hashPassword("Str0ng!Pass#2026");
    expect(hash).toContain("$argon2id$");
    expect(await verifyPassword(hash, "Str0ng!Pass#2026")).toBe(true);
    expect(await verifyPassword(hash, "wrong-password")).toBe(false);
  });

  it("generates CSPRNG temporary passwords of requested length", () => {
    const first = generateTemporaryPassword();
    const second = generateTemporaryPassword(16);
    expect(first).toHaveLength(12);
    expect(second).toHaveLength(16);
    expect(first).not.toBe(generateTemporaryPassword());
    expect(second).toMatch(/^[A-Za-z0-9!@#$]+$/);
  });
});
