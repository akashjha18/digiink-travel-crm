import fs from "fs";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import { ensureUploadDirectory, uploadsDirectory } from "./uploads";

const createdDirs: string[] = [];

afterEach(() => {
  while (createdDirs.length > 0) {
    const dir = createdDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("ensureUploadDirectory", () => {
  it("creates nested directories within uploadsDirectory", () => {
    const marker = `vitest-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const target = ensureUploadDirectory(marker, "nested");
    createdDirs.push(path.join(uploadsDirectory, marker));
    expect(target.startsWith(uploadsDirectory)).toBe(true);
    expect(fs.existsSync(target)).toBe(true);
  });

  it("rejects path traversal and absolute escapes", () => {
    expect(() => ensureUploadDirectory("..", "outside")).toThrow("Invalid upload directory path");
    expect(() => ensureUploadDirectory(path.resolve("/tmp/escape-test"))).toThrow("Invalid upload directory path");
  });
});
