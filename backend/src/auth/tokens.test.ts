import { describe, expect, it } from "vitest";
import {
  signAccessToken,
  signOtpPendingToken,
  signRefreshToken,
  verifyAccessToken,
  verifyOtpPendingToken,
  verifyRefreshToken,
} from "./tokens";

describe("JWT token helpers", () => {
  it("signs and verifies access tokens", () => {
    const token = signAccessToken({ sub: "user-1", clientId: "client-1", role: "CLIENT_USER", isClientAdmin: false });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe("user-1");
    expect(decoded.clientId).toBe("client-1");
    expect(decoded.role).toBe("CLIENT_USER");
  });

  it("signs and verifies refresh tokens", () => {
    const token = signRefreshToken({ sub: "user-2", clientId: "client-1", role: "CLIENT_USER" });
    const decoded = verifyRefreshToken(token);
    expect(decoded.sub).toBe("user-2");
    expect(decoded.role).toBe("CLIENT_USER");
  });

  it("validates OTP pending token purpose and rejects non-OTP tokens", () => {
    const otpToken = signOtpPendingToken({ sub: "user-3", clientId: "client-1" });
    expect(verifyOtpPendingToken(otpToken)).toMatchObject({
      sub: "user-3",
      clientId: "client-1",
      purpose: "LOGIN_OTP",
    });

    const accessToken = signAccessToken({ sub: "user-3", clientId: "client-1", role: "CLIENT_USER" });
    expect(() => verifyOtpPendingToken(accessToken)).toThrow("Invalid token purpose");
  });
});
