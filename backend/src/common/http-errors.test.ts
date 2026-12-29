import { describe, expect, it, vi } from "vitest";
import type { Response } from "express";
import { ApiError, Errors } from "./http-errors";
import { fail, ok } from "./response";

function mockResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
}

describe("ApiError and Errors factories", () => {
  it("constructs expected status codes and error codes", () => {
    expect(Errors.unauthorized()).toMatchObject({ statusCode: 401, code: "UNAUTHORIZED" });
    expect(Errors.forbidden()).toMatchObject({ statusCode: 403, code: "FEATURE_NOT_ENTITLED" });
    expect(Errors.forbidden("Blocked", "CUSTOM")).toMatchObject({ statusCode: 403, message: "Blocked", code: "CUSTOM" });
    expect(Errors.notFound("Missing")).toMatchObject({ statusCode: 404, message: "Missing", code: "NOT_FOUND" });
    expect(Errors.badRequest()).toMatchObject({ statusCode: 400, code: "BAD_REQUEST" });
    expect(Errors.locked()).toMatchObject({ statusCode: 423, code: "SUBSCRIPTION_LOCKED" });
    expect(Errors.badRequest()).toBeInstanceOf(ApiError);
  });
});

describe("response helpers", () => {
  it("ok wraps payload with success envelope", () => {
    const res = mockResponse();
    ok(res, { id: 1 }, "Created");
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { id: 1 }, message: "Created" });
  });

  it("fail sends status code and error envelope", () => {
    const res = mockResponse();
    fail(res, 404, "Not found", "NOT_FOUND");
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: "Not found", code: "NOT_FOUND" });
  });
});
