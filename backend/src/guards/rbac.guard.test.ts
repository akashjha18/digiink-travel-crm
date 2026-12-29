import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";

vi.mock("../db/prisma", () => ({
  prisma: {
    role: {
      findFirst: vi.fn(),
    },
  },
}));

import { prisma } from "../db/prisma";
import { assertNotSelfDeletion, requirePermission } from "./rbac.guard";

function mockRes() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("assertNotSelfDeletion", () => {
  it("throws 400 when requester matches target and passes otherwise", () => {
    expect(() => assertNotSelfDeletion("u1", "u1")).toThrow("You cannot delete your own account");
    expect(() => assertNotSelfDeletion("u1", "u2")).not.toThrow();
  });
});

describe("requirePermission", () => {
  it("returns 403 when tenant or role context is missing", async () => {
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    await requirePermission("bookings", "view")({} as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("bypasses role lookup for client admins", async () => {
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    await requirePermission("bookings", "delete")(
      { clientId: "c1", auth: { sub: "u1", role: "CLIENT_USER", roleId: "r1", isClientAdmin: true } } as Request,
      res,
      next,
    );
    expect(next).toHaveBeenCalledOnce();
    expect(prisma.role.findFirst).not.toHaveBeenCalled();
  });

  it("allows granted permission and rejects denied permission", async () => {
    vi.mocked(prisma.role.findFirst).mockResolvedValueOnce({
      permissionsJson: { bookings: { view: true, delete: false } },
    } as never);
    const nextAllowed = vi.fn() as unknown as NextFunction;
    await requirePermission("bookings", "view")(
      { clientId: "c1", auth: { sub: "u2", role: "CLIENT_USER", roleId: "r2", isClientAdmin: false } } as Request,
      mockRes(),
      nextAllowed,
    );
    expect(nextAllowed).toHaveBeenCalledOnce();

    vi.mocked(prisma.role.findFirst).mockResolvedValueOnce({
      permissionsJson: { bookings: { view: true, delete: false } },
    } as never);
    const deniedRes = mockRes();
    const nextDenied = vi.fn() as unknown as NextFunction;
    await requirePermission("bookings", "delete")(
      { clientId: "c1", auth: { sub: "u2", role: "CLIENT_USER", roleId: "r2", isClientAdmin: false } } as Request,
      deniedRes,
      nextDenied,
    );
    expect(nextDenied).not.toHaveBeenCalled();
    expect(deniedRes.status).toHaveBeenCalledWith(403);
  });
});
