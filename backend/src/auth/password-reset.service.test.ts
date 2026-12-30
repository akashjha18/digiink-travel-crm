import crypto from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma", () => ({
  prisma: {
    passwordResetOtp: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("../email/email.service", () => ({
  sendMail: vi.fn(),
}));

import { prisma } from "../db/prisma";
import { sendMail } from "../email/email.service";
import { createPasswordResetOtp, issuePasswordResetOtp, verifyPasswordResetOtp } from "./password-reset.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("password reset OTP service", () => {
  it("stores only SHA-256 hash when creating a reset OTP", async () => {
    const code = await createPasswordResetOtp("u-1", 15);
    expect(code).toMatch(/^\d{6}$/);
    const data = vi.mocked(prisma.passwordResetOtp.create).mock.calls[0][0].data;
    expect(data.userId).toBe("u-1");
    expect(data.codeHash).toBe(crypto.createHash("sha256").update(code).digest("hex"));
    expect(data.codeHash).not.toBe(code);
    expect(new Date(data.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("emails the generated 6-digit reset code", async () => {
    await issuePasswordResetOtp("u-2", "user@example.com");
    expect(sendMail).toHaveBeenCalledOnce();
    const [, subject, body] = vi.mocked(sendMail).mock.calls[0];
    expect(subject).toContain("password reset");
    expect(body).toMatch(/\b\d{6}\b/);
  });

  it("rejects missing/expired OTPs and marks valid OTP consumed", async () => {
    vi.mocked(prisma.passwordResetOtp.findFirst).mockResolvedValueOnce(null);
    expect(await verifyPasswordResetOtp("u-1", "000000")).toBe(false);
    expect(prisma.passwordResetOtp.update).not.toHaveBeenCalled();

    vi.mocked(prisma.passwordResetOtp.findFirst).mockResolvedValueOnce({ id: "reset-5" } as never);
    expect(await verifyPasswordResetOtp("u-1", "123456")).toBe(true);
    expect(prisma.passwordResetOtp.update).toHaveBeenCalledWith({
      where: { id: "reset-5" },
      data: { consumed: true },
    });
  });
});
