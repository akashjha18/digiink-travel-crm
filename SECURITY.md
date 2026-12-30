# Security Policy

## Reporting a Vulnerability

Please report security vulnerabilities privately through GitHub Security Advisories or directly to the repository owner before public disclosure.

## Built-in Protections

- Multi-tenant data isolation via `scopeTenant` (`req.clientId`) on tenant routes.
- `argon2id` password hashing and CSPRNG (`crypto.randomInt`) temporary password and OTP generation.
- AES-256-GCM encryption for stored integration tokens (`ENCRYPTION_KEY` enforced in production).
- Upload path-traversal protection in `ensureUploadDirectory`.
- SHA-256 hashed OTPs with expiry and single-use consumption.

## Production Checklist

- Provide unique, strong `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `ENCRYPTION_KEY` (32+ chars).
- Never commit `.env` files, private keys, or database backups.
