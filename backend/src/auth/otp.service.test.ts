import crypto from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma", () => ({
  prisma: {
    loginOtp: {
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
import { issueLoginOtp, verifyLoginOtp } from "./otp.service";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("OTP service", () => {
  it("stores only the SHA-256 hash and emails a 6-digit code", async () => {
    await issueLoginOtp("u-1", "user@example.com");
    expect(prisma.loginOtp.create).toHaveBeenCalledOnce();
    expect(sendMail).toHaveBeenCalledOnce();

    const [, subject, body] = vi.mocked(sendMail).mock.calls[0];
    expect(subject).toContain("login code");
    const match = body.match(/\b(\d{6})\b/);
    expect(match).not.toBeNull();
    const sentCode = match![1];

    const savedData = vi.mocked(prisma.loginOtp.create).mock.calls[0][0].data;
    expect(savedData.userId).toBe("u-1");
    expect(savedData.codeHash).toBe(crypto.createHash("sha256").update(sentCode).digest("hex"));
    expect(savedData.codeHash).not.toBe(sentCode);
    expect(new Date(savedData.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("returns false when OTP is missing/expired and consumes valid OTP", async () => {
    vi.mocked(prisma.loginOtp.findFirst).mockResolvedValueOnce(null);
    expect(await verifyLoginOtp("u-1", "123456")).toBe(false);
    expect(prisma.loginOtp.update).not.toHaveBeenCalled();

    vi.mocked(prisma.loginOtp.findFirst).mockResolvedValueOnce({ id: "otp-9" } as never);
    expect(await verifyLoginOtp("u-1", "654321")).toBe(true);
    expect(prisma.loginOtp.update).toHaveBeenCalledWith({
      where: { id: "otp-9" },
      data: { consumed: true },
    });
  });
});
