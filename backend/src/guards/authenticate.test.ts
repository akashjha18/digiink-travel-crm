import { describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { signAccessToken } from "../auth/tokens";
import { authenticate, requireSuperAdmin } from "./authenticate";

function mockRes() {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

describe("authenticate middleware", () => {
  it("returns 401 when Authorization header is missing or malformed", () => {
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate({ headers: {} } as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();

    const res2 = mockRes();
    authenticate({ headers: { authorization: "Basic abc" } } as Request, res2, next);
    expect(res2.status).toHaveBeenCalledWith(401);
  });

  it("returns 401 for an invalid token", () => {
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate({ headers: { authorization: "Bearer not-a-jwt" } } as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches decoded payload for a valid bearer token", () => {
    const token = signAccessToken({ sub: "u1", clientId: "c1", role: "CLIENT_USER" });
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = vi.fn() as unknown as NextFunction;
    authenticate(req, mockRes(), next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.auth?.sub).toBe("u1");
    expect(req.auth?.role).toBe("CLIENT_USER");
  });
});

describe("requireSuperAdmin", () => {
  it("rejects non-super-admins with 403 and allows SUPER_ADMIN", () => {
    const denied = mockRes();
    const nextDenied = vi.fn() as unknown as NextFunction;
    requireSuperAdmin({ auth: { sub: "u1", role: "CLIENT_USER" } } as Request, denied, nextDenied);
    expect(denied.status).toHaveBeenCalledWith(403);
    expect(nextDenied).not.toHaveBeenCalled();

    const nextAllowed = vi.fn() as unknown as NextFunction;
    requireSuperAdmin({ auth: { sub: "sa1", role: "SUPER_ADMIN" } } as Request, mockRes(), nextAllowed);
    expect(nextAllowed).toHaveBeenCalledOnce();
  });
});
