import { describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { enforceUsageLimit, getEffectiveEntitlements, requireEntitlement } from "./entitlement.guard";

function mockRes() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

describe("getEffectiveEntitlements", () => {
  it("merges plan baseline with object and JSON string overrides", () => {
    const fromObject = getEffectiveEntitlements({
      plan: { entitlements: { bookings: true, custom_modules: false } },
      customEntitlements: { custom_modules: true, ignored: "yes" },
    });
    expect(fromObject).toEqual({ bookings: true, custom_modules: true });

    const fromJson = getEffectiveEntitlements({
      plan: { entitlements: { bookings: true } },
      customEntitlements: JSON.stringify({ bookings: false, reports: true }),
    });
    expect(fromJson).toEqual({ bookings: false, reports: true });
  });

  it("ignores malformed JSON customEntitlements without throwing", () => {
    expect(getEffectiveEntitlements({ plan: { entitlements: { bookings: true } }, customEntitlements: "{bad" }))
      .toEqual({ bookings: true });
  });
});

describe("requireEntitlement", () => {
  it("calls next when enabled and responds 403 when disabled", () => {
    const next = vi.fn() as unknown as NextFunction;
    const allowedRes = mockRes();
    requireEntitlement("bookings")({ client: { plan: { entitlements: { bookings: true } } } } as Request, allowedRes, next);
    expect(next).toHaveBeenCalledOnce();

    const deniedRes = mockRes();
    const deniedNext = vi.fn() as unknown as NextFunction;
    requireEntitlement("bookings")({ client: { plan: { entitlements: { bookings: false } } } } as Request, deniedRes, deniedNext);
    expect(deniedNext).not.toHaveBeenCalled();
    expect(deniedRes.status).toHaveBeenCalledWith(403);
  });
});

describe("enforceUsageLimit", () => {
  it("allows unlimited null/undefined and enforces strict numeric ceiling", () => {
    expect(enforceUsageLimit(null, 999)).toBe(true);
    expect(enforceUsageLimit(undefined, 999)).toBe(true);
    expect(enforceUsageLimit(5, 4)).toBe(true);
    expect(enforceUsageLimit(5, 5)).toBe(false);
    expect(enforceUsageLimit(5, 6)).toBe(false);
  });
});
