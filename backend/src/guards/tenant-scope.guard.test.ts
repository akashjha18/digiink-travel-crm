import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";

vi.mock("../db/prisma", () => ({
  prisma: {
    client: {
      findUnique: vi.fn(),
    },
  },
}));

import { prisma } from "../db/prisma";
import { scopeTenant } from "./tenant-scope.guard";

function mockRes() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("scopeTenant", () => {
  it("rejects non-client or missing clientId with 403", async () => {
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    await scopeTenant()({ auth: { sub: "admin", role: "SUPER_ADMIN" } } as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 404 when client record does not exist", async () => {
    vi.mocked(prisma.client.findUnique).mockResolvedValueOnce(null);
    const res = mockRes();
    await scopeTenant()({ auth: { sub: "u1", role: "CLIENT_USER", clientId: "missing" } } as Request, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 423 when subscription is locked", async () => {
    vi.mocked(prisma.client.findUnique).mockResolvedValueOnce({
      id: "c1",
      subscriptionExpiry: new Date("2020-01-01T00:00:00.000Z"),
      subscriptionStatus: "LOCKED",
      lockedAt: new Date("2020-01-02T00:00:00.000Z"),
      graceEndsAt: null,
      plan: { entitlements: {} },
    } as never);
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    await scopeTenant()({ auth: { sub: "u1", role: "CLIENT_USER", clientId: "c1" } } as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(423);
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches clientId and calls next for active tenant", async () => {
    const future = new Date(Date.now() + 90 * 86400 * 1000);
    vi.mocked(prisma.client.findUnique).mockResolvedValueOnce({
      id: "c2",
      subscriptionExpiry: future,
      subscriptionStatus: "ACTIVE",
      lockedAt: null,
      graceEndsAt: null,
      plan: { entitlements: { bookings: true } },
    } as never);
    const req = { auth: { sub: "u1", role: "CLIENT_USER", clientId: "c2" } } as Request;
    const next = vi.fn() as unknown as NextFunction;
    await scopeTenant()(req, mockRes(), next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.clientId).toBe("c2");
    expect((req.client as { effectiveEntitlements?: Record<string, boolean> }).effectiveEntitlements).toEqual({
      bookings: true,
    });
  });
});
