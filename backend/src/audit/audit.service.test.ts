import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma", () => ({
  prisma: {
    superAdminAuditLog: { create: vi.fn() },
    auditLog: { create: vi.fn() },
  },
}));

import { prisma } from "../db/prisma";
import { logSuperAdminAction, logTenantAction } from "./audit.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("audit service", () => {
  it("logs super admin actions with default empty metadata", async () => {
    await logSuperAdminAction({
      actorId: "sa-1",
      actorEmail: "admin@example.com",
      action: "CLIENT_LOCKED",
      targetClientId: "c-1",
    });
    expect(prisma.superAdminAuditLog.create).toHaveBeenCalledWith({
      data: {
        actorId: "sa-1",
        actorEmail: "admin@example.com",
        action: "CLIENT_LOCKED",
        targetClientId: "c-1",
        metadata: {},
        ipAddress: undefined,
      },
    });
  });

  it("logs tenant actions scoped by clientId", async () => {
    await logTenantAction({
      clientId: "c-9",
      userId: "u-2",
      action: "BOOKING_CREATED",
      target: "b-42",
      metadata: { amount: 1500 },
      ipAddress: "127.0.0.1",
    });
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        clientId: "c-9",
        userId: "u-2",
        action: "BOOKING_CREATED",
        target: "b-42",
        metadata: { amount: 1500 },
        ipAddress: "127.0.0.1",
      },
    });
  });
});
