import { describe, expect, it } from "vitest";
import { computeEffectiveStatus } from "./subscription-state";

describe("computeEffectiveStatus", () => {
  const expiry = new Date("2026-06-30T00:00:00.000Z");

  it("returns ACTIVE well before expiry", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const result = computeEffectiveStatus({ subscriptionExpiry: expiry, now });
    expect(result.status).toBe("ACTIVE");
    expect(result.graceEndsAt.getTime()).toBeGreaterThan(expiry.getTime());
    expect(result.deleteAt.getTime()).toBeGreaterThan(result.graceEndsAt.getTime());
  });

  it("returns EXPIRING_SOON immediately before expiry", () => {
    const now = new Date("2026-06-29T12:00:00.000Z");
    const result = computeEffectiveStatus({ subscriptionExpiry: expiry, now });
    expect(result.status).toBe("EXPIRING_SOON");
  });

  it("returns GRACE after expiry and before graceEndsAt", () => {
    const graceEndsAt = new Date("2026-07-10T00:00:00.000Z");
    const now = new Date("2026-07-02T00:00:00.000Z");
    const result = computeEffectiveStatus({ subscriptionExpiry: expiry, graceEndsAt, now });
    expect(result.status).toBe("GRACE");
    expect(result.graceEndsAt.toISOString()).toBe(graceEndsAt.toISOString());
  });

  it("returns LOCKED once grace period has elapsed", () => {
    const graceEndsAt = new Date("2026-07-05T00:00:00.000Z");
    const now = new Date("2026-07-06T00:00:00.000Z");
    const result = computeEffectiveStatus({ subscriptionExpiry: expiry, graceEndsAt, now });
    expect(result.status).toBe("LOCKED");
  });

  it("preserves DELETED regardless of dates", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const result = computeEffectiveStatus({
      subscriptionExpiry: expiry,
      currentStatus: "DELETED",
      now,
    });
    expect(result.status).toBe("DELETED");
  });

  it("locks immediately when lockedAt or currentStatus=LOCKED is set", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    expect(
      computeEffectiveStatus({ subscriptionExpiry: expiry, lockedAt: now, now }).status,
    ).toBe("LOCKED");
    expect(
      computeEffectiveStatus({ subscriptionExpiry: expiry, currentStatus: "LOCKED", now }).status,
    ).toBe("LOCKED");
  });
});
