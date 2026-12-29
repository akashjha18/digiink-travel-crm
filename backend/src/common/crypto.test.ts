import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "./crypto";

describe("encryptSecret / decryptSecret", () => {
  it("round-trips plaintext and empty strings using unique IVs", () => {
    const secret = "whatsapp-token-example-123";
    const first = encryptSecret(secret);
    const second = encryptSecret(secret);
    expect(first).not.toBe(second);
    expect(decryptSecret(first)).toBe(secret);
    expect(decryptSecret(second)).toBe(secret);
    expect(decryptSecret(encryptSecret(""))).toBe("");
  });

  it("rejects tampered ciphertext", () => {
    const raw = Buffer.from(encryptSecret("sensitive-value"), "base64");
    raw[raw.length - 1] ^= 0xff;
    expect(() => decryptSecret(raw.toString("base64"))).toThrow();
  });
});
